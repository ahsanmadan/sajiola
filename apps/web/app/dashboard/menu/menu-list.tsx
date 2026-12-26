"use client";

import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  ArrowUpDownIcon,
  Calendar01Icon,
  Cancel01Icon,
  Download01Icon,
  EyeIcon,
  Layout3ColumnIcon,
  MoreHorizontalIcon,
  RiceBowl01Icon,
  Search01Icon,
  Upload01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Dialog } from "@/components/animate-ui/dialog";
import {
  Popover as AnimatePopover,
  RadioGroup as AnimateRadioGroup,
} from "@animate-ui/react/primitives/radix-ui";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DashboardSelect } from "../components/dashboard-select";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { MenuNavigation } from "./menu-navigation";
import { useMenuCatalog, type MenuRecord, type MenuService, type MenuStatus } from "./menu-catalog";
import { calculateUnitPrice, formatRupiah, menuDescriptionText } from "./menu-utils";
import { exportMenuCsv, parseMenuCsv, type MenuCsvRow } from "./menu-csv";

type StatusFilter = "Semua" | MenuStatus;
type MetricRange = "Hari ini" | "7 hari terakhir" | "30 hari terakhir";
type ServiceFilter = "Semua layanan" | MenuService;
type SortKey = "name" | "status" | "stock" | "category" | "service" | "portion" | "price";
type SortState = { key: SortKey; direction: "asc" | "desc" };
type TableColumn = "status" | "stock" | "category" | "service" | "portion" | "price";
type ImportPreview = { fileName: string; rows: MenuCsvRow[]; errors: string[] };

const statusFilters: StatusFilter[] = ["Semua", "Aktif", "Draf", "Tidak terdaftar"];
const metricRanges: { value: MetricRange; comparison: string }[] = [
  { value: "Hari ini", comparison: "Dibandingkan dengan kemarin hingga jam saat ini" },
  { value: "7 hari terakhir", comparison: "Dibandingkan dengan 7 hari sebelumnya" },
  { value: "30 hari terakhir", comparison: "Dibandingkan dengan 30 hari sebelumnya" },
];
const serviceFilters: ServiceFilter[] = ["Semua layanan", "Langganan", "Acara", "Keduanya"];
const tableColumns: { id: TableColumn; label: string }[] = [
  { id: "status", label: "Status" },
  { id: "stock", label: "Porsi tersedia" },
  { id: "category", label: "Kategori" },
  { id: "service", label: "Layanan" },
  { id: "portion", label: "Ukuran porsi" },
  { id: "price", label: "Harga" },
];
const defaultColumns: Record<TableColumn, boolean> = {
  status: true,
  stock: true,
  category: true,
  service: true,
  portion: true,
  price: true,
};

function menuStartingPrice(menu: MenuRecord) {
  return menu.variants.length
    ? Math.min(...menu.variants.map((variant) => variant.price))
    : menu.price;
}

function menuStockAt(menu: MenuRecord, locationId: string) {
  if (!menu.inventoryTracked) return null;
  return menu.variants.length
    ? menu.variants.reduce((total, variant) => total + (variant.stockByLocation[locationId] ?? 0), 0)
    : menu.stockByLocation[locationId] ?? 0;
}

function unitPriceText(menu: MenuRecord, price = menuStartingPrice(menu)) {
  if (!menu.unitPrice) return "";
  const amount = calculateUnitPrice(
    price,
    menu.unitPrice.quantity,
    menu.unitPrice.unit,
    menu.unitPrice.baseQuantity,
    menu.unitPrice.baseUnit,
  );
  if (amount === null) return "";
  return `${formatRupiah(amount)} per ${menu.unitPrice.baseQuantity} ${menu.unitPrice.baseUnit}`;
}

function SortHeader({
  label,
  column,
  sort,
  onSort,
}: {
  label: string;
  column: SortKey;
  sort: SortState;
  onSort: (column: SortKey) => void;
}) {
  const active = sort.key === column;
  const direction = active ? sort.direction : undefined;
  const ariaSort =
    direction === "asc" ? "ascending" : direction === "desc" ? "descending" : "none";
  const sortIcon =
    direction === "asc" ? ArrowUp01Icon : direction === "desc" ? ArrowDown01Icon : ArrowUpDownIcon;
  return (
    <th
      aria-sort={ariaSort}
      className="last:rounded-r-lg px-3 py-2.5 font-medium"
      scope="col"
    >
      <button
        className="group inline-flex items-center gap-1 text-left hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        onClick={() => onSort(column)}
        type="button"
      >
        {label}
        <span
          aria-hidden="true"
          className="grid size-3.5 place-items-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <HugeiconsIcon color="currentColor" icon={sortIcon} size={14} strokeWidth={1.5} />
        </span>
      </button>
    </th>
  );
}

function MetricTooltip({
  title,
  description,
  formula,
}: {
  title: string;
  description: string;
  formula: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          className="cursor-help border-0 bg-transparent p-0 text-left text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          type="button"
        >
          {title}
        </button>
      </TooltipTrigger>
      <TooltipContent
        align="start"
        className="max-w-[360px] rounded-xl bg-[#101010] px-4 py-3 text-left text-white shadow-[0_12px_28px_rgba(0,0,0,0.24)]"
        side="bottom"
        sideOffset={6}
      >
        <div className="grid gap-1">
          <p className="text-sm leading-5 font-semibold">{title}</p>
          <p className="text-sm leading-5">{description}</p>
          <p className="font-mono text-xs leading-4 text-[#b6b6b6]">{formula}</p>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}

export function MenuList() {
  const router = useRouter();
  const {
    categories,
    clearNotice,
    importMenus,
    locations,
    menus,
    notice,
    ready,
    storageWarning,
  } = useMenuCatalog();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("Semua");
  const [metricRange, setMetricRange] = useState<MetricRange>("30 hari terakhir");
  const [metricRangeOpen, setMetricRangeOpen] = useState(false);
  const [service, setService] = useState<ServiceFilter>("Semua layanan");
  const [categoryId, setCategoryId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sort, setSort] = useState<SortState>({ key: "name", direction: "asc" });
  const [columns, setColumns] = useState(defaultColumns);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [importPreview, setImportPreview] = useState<ImportPreview | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const selectAllRef = useRef<HTMLInputElement>(null);
  const importFileRef = useRef<HTMLInputElement>(null);
  const categoryNames = useMemo(() => new Map(
    categories.map((category) => [category.id, category.name]),
  ), [categories]);
  const location = locations.find((item) => item.id === locationId);
  const columnsChanged = tableColumns.some(
    (column) => columns[column.id] !== defaultColumns[column.id],
  );

  useEffect(() => {
    if (locations.length === 0) {
      setLocationId("");
      return;
    }
    if (!locations.some((item) => item.id === locationId)) {
      setLocationId(
        locations.find((item) => item.isPrimary)?.id ?? locations[0].id,
      );
    }
  }, [locationId, locations]);

  const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
  const sortedMenus = useMemo(
    () =>
      [...menus].sort((left, right) => {
        const stockDifference =
          (menuStockAt(left, locationId) ?? 0) -
          (menuStockAt(right, locationId) ?? 0);
        let comparison = 0;
        switch (sort.key) {
          case "name":
            comparison = left.name.localeCompare(right.name, "id-ID");
            break;
          case "status":
            comparison = left.status.localeCompare(right.status, "id-ID");
            break;
          case "stock":
            comparison = stockDifference;
            break;
          case "category":
            comparison = (categoryNames.get(left.categoryId) ?? "").localeCompare(
              categoryNames.get(right.categoryId) ?? "",
              "id-ID",
            );
            break;
          case "service":
            comparison = left.service.localeCompare(right.service, "id-ID");
            break;
          case "portion":
            comparison = left.portionLabel.localeCompare(right.portionLabel, "id-ID");
            break;
          case "price":
            comparison = menuStartingPrice(left) - menuStartingPrice(right);
            break;
        }
        return sort.direction === "asc" ? comparison : -comparison;
      }),
    [categoryNames, locationId, menus, sort],
  );
  const visibleMenus = useMemo(
    () =>
      sortedMenus.filter((menu) => {
        const matchesSearch =
          !normalizedQuery ||
          `${menu.name} ${menuDescriptionText(menu.description)} ${menu.portionLabel} ${menu.sku} ${menu.barcodes.map((barcode) => barcode.value).join(" ")} ${menu.variants.map((variant) => variant.label).join(" ")}`
            .toLocaleLowerCase("id-ID")
            .includes(normalizedQuery);
        const matchesStatus = status === "Semua" || status === menu.status;
        const matchesService =
          service === "Semua layanan" || menu.service === service;
        const matchesCategory = !categoryId || menu.categoryId === categoryId;
        return matchesSearch && matchesStatus && matchesService && matchesCategory;
      }),
    [categoryId, normalizedQuery, service, sortedMenus, status],
  );

  const selectedMenus = useMemo(
    () => sortedMenus.filter((menu) => selectedIds.includes(menu.id)),
    [selectedIds, sortedMenus],
  );
  const displayedMenus = showSelectedOnly ? selectedMenus : visibleMenus;
  const semuaTerpilih =
    displayedMenus.length > 0 &&
    displayedMenus.every((menu) => selectedIds.includes(menu.id));
  const sebagianTerpilih =
    displayedMenus.some((menu) => selectedIds.includes(menu.id)) && !semuaTerpilih;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = sebagianTerpilih;
    }
  }, [sebagianTerpilih]);

  function urutkan(column: SortKey) {
    setSort((current) => ({
      key: column,
      direction:
        current.key === column && current.direction === "asc" ? "desc" : "asc",
    }));
  }

  function toggleSelection(id: string) {
    if (
      showSelectedOnly &&
      selectedMenus.length === 1 &&
      selectedIds.includes(id)
    ) {
      setSelectedIds([]);
      setShowSelectedOnly(false);
      return;
    }
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  function toggleSelectAll() {
    if (showSelectedOnly) {
      setSelectedIds([]);
      setShowSelectedOnly(false);
      return;
    }
    setSelectedIds((current) =>
      semuaTerpilih
        ? current.filter((id) => !displayedMenus.some((menu) => menu.id === id))
        : [...new Set([...current, ...displayedMenus.map((menu) => menu.id)])],
    );
  }

  function exportSelected() {
    const selectedMenus = selectedIds.length
      ? menus.filter((menu) => selectedIds.includes(menu.id))
      : menus;
    const blob = new Blob([exportMenuCsv(selectedMenus, categories, locations)], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "sajiola-menu.csv";
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  async function siapkanImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 2_000_000) {
        throw new Error("Ukuran file CSV maksimal 2 MB.");
      }
      const result = parseMenuCsv(await file.text());
      setImportPreview({ fileName: file.name, ...result });
    } catch (error) {
      setImportPreview({
        fileName: file.name,
        rows: [],
        errors: [
          error instanceof Error
            ? error.message
            : "CSV tidak bisa dibaca. Periksa file lalu coba lagi.",
        ],
      });
    } finally {
      event.target.value = "";
    }
  }

  function applyImport() {
    if (!importPreview || importPreview.errors.length > 0) return;
    importMenus(importPreview.rows);
    setImportPreview(null);
  }

  return (
    <div className="px-5 py-4 sm:px-6 sm:py-5">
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
        <div className="flex items-center gap-2">
          <input
            aria-hidden="true"
            accept=".csv,text/csv"
            className="hidden"
            onChange={siapkanImport}
            ref={importFileRef}
            tabIndex={-1}
            type="file"
          />
          <div className="hidden items-center gap-2 lg:flex">
            <button
              className="inline-flex h-7 items-center gap-1 rounded-full border border-line bg-white px-2.5 text-xs font-normal text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              onClick={() => setPreviewOpen(true)}
              type="button"
            >
              <HugeiconsIcon aria-hidden="true" color="currentColor" icon={EyeIcon} size={14} strokeWidth={1.5} />
              Lihat sebagai
            </button>
            <button
              className="inline-flex h-7 items-center gap-1 rounded-full border border-line bg-white px-2.5 text-xs font-normal text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              onClick={() => importFileRef.current?.click()}
              type="button"
            >
              <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Upload01Icon} size={14} strokeWidth={1.5} />
              Impor
            </button>
            <button
              className="inline-flex h-7 items-center gap-1 rounded-full border border-line bg-white px-2.5 text-xs font-normal text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              onClick={exportSelected}
              type="button"
            >
              <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Download01Icon} size={14} strokeWidth={1.5} />
              Ekspor
            </button>
          </div>
          <div className="hidden items-center gap-2 md:flex lg:hidden">
            <button
              className="inline-flex h-7 items-center gap-1 rounded-full border border-line bg-white px-2.5 text-xs font-normal text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              onClick={() => setPreviewOpen(true)}
              type="button"
            >
              <HugeiconsIcon aria-hidden="true" color="currentColor" icon={EyeIcon} size={14} strokeWidth={1.5} />
              Lihat sebagai
            </button>
            <button
              className="inline-flex h-7 items-center gap-1 rounded-full border border-line bg-white px-2.5 text-xs font-normal text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              onClick={() => importFileRef.current?.click()}
              type="button"
            >
              <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Upload01Icon} size={14} strokeWidth={1.5} />
              Impor
            </button>
            <details className="relative">
              <summary
                aria-label="Tindakan lainnya"
                className="grid h-7 w-7 cursor-pointer list-none place-items-center rounded-full border border-line bg-white text-sm text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <HugeiconsIcon aria-hidden="true" color="currentColor" icon={MoreHorizontalIcon} size={16} strokeWidth={1.5} />
              </summary>
              <div className="absolute right-0 top-full z-30 mt-2 min-w-32 rounded-lg border border-line bg-white p-1 shadow-lg">
                <button
                  className="w-full rounded-md px-3 py-2 text-left text-sm text-ink hover:bg-[#f5f6f5] focus-visible:outline-2 focus-visible:outline-accent"
                  onClick={exportSelected}
                  type="button"
                >
                  Ekspor
                </button>
              </div>
            </details>
          </div>
          <details className="relative md:hidden">
            <summary
              aria-label="Tindakan halaman"
              className="grid h-7 w-7 cursor-pointer list-none place-items-center rounded-full border border-line bg-white text-sm text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                <HugeiconsIcon aria-hidden="true" color="currentColor" icon={MoreHorizontalIcon} size={16} strokeWidth={1.5} />
            </summary>
            <div className="absolute right-0 top-full z-30 mt-2 min-w-40 rounded-lg border border-line bg-white p-1 shadow-lg">
              <button
                className="w-full rounded-md px-3 py-2 text-left text-sm text-ink hover:bg-[#f5f6f5] focus-visible:outline-2 focus-visible:outline-accent"
                onClick={() => setPreviewOpen(true)}
                type="button"
              >
                Lihat sebagai
              </button>
              <button
                className="w-full rounded-md px-3 py-2 text-left text-sm text-ink hover:bg-[#f5f6f5] focus-visible:outline-2 focus-visible:outline-accent"
                onClick={() => importFileRef.current?.click()}
                type="button"
              >
                Impor
              </button>
              <button
                className="w-full rounded-md px-3 py-2 text-left text-sm text-ink hover:bg-[#f5f6f5] focus-visible:outline-2 focus-visible:outline-accent"
                onClick={exportSelected}
                type="button"
              >
                Ekspor
              </button>
            </div>
          </details>
          <Link
            aria-label="Tambah menu"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-b from-[#303030] to-[#202020] text-xs font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.24)] no-underline hover:from-[#383838] hover:to-[#252525] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:h-7 md:w-auto md:px-3 md:text-xs"
            href="/dashboard/menu/baru"
          >
            <span className="md:hidden">
              <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={16} strokeWidth={1.5} />
            </span>
            <span className="hidden items-center gap-1 md:inline-flex">
              <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={14} strokeWidth={1.5} />
              Menu
            </span>
          </Link>
        </div>
      </header>

      <MenuNavigation aktif="menu" />

      <TooltipProvider delayDuration={250}>
        <div
          aria-label="Ringkasan menu"
          className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-[13px] sm:grid-cols-[110px_1fr_1fr_1.2fr] sm:gap-0"
        >
        <div className="relative flex items-center border-r border-line pr-3">
          <AnimatePopover.Root open={metricRangeOpen} onOpenChange={setMetricRangeOpen}>
            <AnimatePopover.Trigger asChild>
              <button
                aria-expanded={metricRangeOpen}
                aria-label={`Kontrol tanggal: ${metricRange}`}
                className="flex h-7 cursor-pointer items-center gap-1.5 rounded-lg bg-[#f4f5f4] px-2.5 text-[13px] text-ink transition-colors hover:bg-[#eef0ee] active:bg-[#e8eae8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                type="button"
              >
                <HugeiconsIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-ink"
                  color="currentColor"
                  icon={Calendar01Icon}
                  size={16}
                  strokeWidth={1.5}
                />
                {metricRange === "30 hari terakhir" ? "30 hari" : metricRange}
              </button>
            </AnimatePopover.Trigger>
            <AnimatePopover.Portal>
              <AnimatePopover.Content
                align="start"
                className="z-30 grid min-w-[340px] gap-1 rounded-xl border border-line bg-white p-1 shadow-lg"
                side="bottom"
                sideOffset={4}
              >
                <AnimateRadioGroup.Root
                  aria-label="Periode ringkasan menu"
                  className="grid gap-1"
                  onValueChange={(value) => {
                    const selected = metricRanges.find((range) => range.value === value);
                    if (!selected) return;
                    setMetricRange(selected.value);
                    setMetricRangeOpen(false);
                  }}
                  value={metricRange}
                >
                  {metricRanges.map((range) => (
                    <AnimateRadioGroup.Item
                      className="group flex w-full cursor-pointer items-start gap-2 rounded-lg px-1.5 py-1 text-left text-ink outline-none hover:bg-[#f5f6f5] active:bg-[#eef0ee] focus-visible:ring-2 focus-visible:ring-accent/40"
                      key={range.value}
                      value={range.value}
                    >
                      <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border border-[#c9c9c9] bg-white group-data-[state=checked]:border-[#111] group-data-[state=checked]:bg-[#111]">
                        <AnimateRadioGroup.Indicator className="grid size-4 place-items-center">
                          <span className="size-1.5 rounded-full bg-white" />
                        </AnimateRadioGroup.Indicator>
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm text-ink">{range.value}</span>
                        <span className="mt-1 block text-xs leading-4 text-muted">
                          {range.comparison}
                        </span>
                      </span>
                    </AnimateRadioGroup.Item>
                  ))}
                </AnimateRadioGroup.Root>
              </AnimatePopover.Content>
            </AnimatePopover.Portal>
          </AnimatePopover.Root>
        </div>
        <div className="sm:pl-4">
          <MetricTooltip
            title="Rata-rata tingkat penjualan"
            description="Tingkat penjualan selama periode tertentu"
            formula="Tingkat penjualan = unit inventaris terjual / (unit inventaris terjual + unit inventaris akhir)"
          />
          <p className="mt-1 text-ink">—</p>
        </div>
        <div>
          <MetricTooltip
            title="Produk berdasarkan jumlah hari inventaris tersisa"
            description="Perkiraan jumlah hari sisa inventaris"
            formula="Sisa hari inventaris = unit inventaris akhir / unit inventaris terjual per hari"
          />
          <p className="mt-1 text-ink">Tidak ada data</p>
        </div>
        <div>
          <MetricTooltip
            title="Analisis produk ABC"
            description="Nilai semua unit dalam inventaris pada akhir periode yang ditentukan, berdasarkan biayanya"
            formula="Nilai inventaris akhir = unit inventaris akhir × biaya item inventaris"
          />
          <p className="mt-1">
            <span className="inline-block border-b-2 border-[#0e9db0] pb-0.5 font-semibold text-ink">
              Rp 0 C
            </span>
          </p>
        </div>
        </div>
      </TooltipProvider>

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
            <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Cancel01Icon} size={15} strokeWidth={1.5} />
          </button>
        </div>
      ) : null}

      <section
        aria-label="Daftar menu"
        aria-busy={!ready}
        className="mt-8"
      >
        <div className="flex h-10 items-center gap-3 rounded-full border border-line bg-white px-3">
          <details className="relative shrink-0">
            <summary className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-full px-1.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
              {status}
              <HugeiconsIcon aria-hidden="true" color="currentColor" icon={ArrowUpDownIcon} size={14} strokeWidth={1.5} />
            </summary>
            <div
              aria-label="Tampilan status menu"
              className="absolute left-0 top-full z-30 mt-2 grid min-w-36 gap-1 rounded-xl border border-line bg-white p-1.5 shadow-lg"
              role="group"
            >
              {statusFilters.map((filter) => (
                <button
                  aria-pressed={status === filter}
                  className="rounded-lg px-2.5 py-2 text-left text-sm text-ink hover:bg-[#f5f6f5] focus-visible:outline-2 focus-visible:outline-accent"
                  key={filter}
                  onClick={(event) => {
                    setStatus(filter);
                    const details = event.currentTarget.closest("details");
                    if (details) details.open = false;
                  }}
                  type="button"
                >
                  {filter}
                </button>
              ))}
            </div>
          </details>
          <div
            className="relative flex h-full min-w-0 flex-1 items-center gap-2"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setFiltersOpen(false);
              }
            }}
          >
            <HugeiconsIcon aria-hidden="true" className="shrink-0 text-muted" color="currentColor" icon={Search01Icon} size={17} strokeWidth={1.5} />
            <input
              aria-controls="menu-filter-options"
              aria-expanded={filtersOpen}
              aria-label="Cari dan filter"
              className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
              onChange={(event) => setQuery(event.target.value)}
              onFocus={() => setFiltersOpen(true)}
              placeholder="Cari dan filter"
              ref={searchRef}
              type="search"
              value={query}
            />
            {query ? (
              <button
                aria-label="Hapus pencarian menu"
                className="grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-[#f2f3f2] hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                onClick={() => {
                  setQuery("");
                  searchRef.current?.focus();
                }}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Cancel01Icon} size={14} strokeWidth={1.5} />
              </button>
            ) : null}
            {filtersOpen ? (
              <div
                className="absolute left-0 top-full z-30 mt-2 grid w-[min(420px,calc(100vw-48px))] gap-3 rounded-xl border border-line bg-white p-3 shadow-lg sm:grid-cols-2"
                id="menu-filter-options"
                role="group"
              >
                <label className="text-xs font-medium text-muted" htmlFor="menu-service-filter">
                  Layanan
                  <DashboardSelect
                    className="mt-1 w-full"
                    height={32}
                    id="menu-service-filter"
                    label="Layanan"
                    onChange={(value) => setService(value as ServiceFilter)}
                    options={serviceFilters}
                    value={service}
                  />
                </label>
                <label className="text-xs font-medium text-muted" htmlFor="menu-category-filter">
                  Kategori
                  <DashboardSelect
                    className="mt-1 w-full"
                    height={32}
                    id="menu-category-filter"
                    label="Kategori"
                    onChange={(value) => setCategoryId(value === "__semua__" ? "" : value)}
                    options={[
                      { value: "__semua__", label: "Semua kategori" },
                      ...categories.map((category) => ({
                        value: category.id,
                        label: category.name,
                      })),
                    ]}
                    value={categoryId || "__semua__"}
                  />
                </label>
                <label className="text-xs font-medium text-muted sm:col-span-2" htmlFor="menu-location-filter">
                  Lokasi inventaris
                  <DashboardSelect
                    className="mt-1 w-full"
                    height={32}
                    id="menu-location-filter"
                    label="Lokasi inventaris"
                    onChange={setLocationId}
                    options={locations.map((item) => ({
                      value: item.id,
                      label: item.name,
                    }))}
                    value={locationId}
                  />
                </label>
              </div>
            ) : null}
          </div>
          <details className="relative shrink-0">
            <summary
              aria-label="Opsi tampilan"
              className="grid size-9 cursor-pointer list-none place-items-center rounded-full text-ink hover:bg-[#f5f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <HugeiconsIcon
                aria-hidden="true"
                color="currentColor"
                icon={Layout3ColumnIcon}
                size={18}
                strokeWidth={1.5}
              />
            </summary>
            <div className="absolute right-0 top-full z-30 mt-2 grid min-w-48 gap-2 rounded-xl border border-line bg-white p-3 shadow-lg">
              <p className="text-xs font-semibold text-ink">Kolom tabel</p>
              {tableColumns.map((column) => (
                <label className="flex items-center gap-2 text-sm text-ink" key={column.id}>
                  <input
                    checked={columns[column.id]}
                    onChange={(event) =>
                      setColumns((current) => ({
                        ...current,
                        [column.id]: event.target.checked,
                      }))
                    }
                    type="checkbox"
                  />
                  {column.label}
                </label>
              ))}
              <div className="mt-1 flex items-center justify-between gap-3 border-t border-line pt-2">
                <button
                  className="text-xs font-medium text-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!columnsChanged}
                  onClick={() => setColumns(defaultColumns)}
                  type="button"
                >
                  Atur ulang tampilan
                </button>
                <button
                  className="rounded-full bg-black px-3 py-1.5 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={!columnsChanged}
                  onClick={(event) => {
                    const details = event.currentTarget.closest("details");
                    if (details) details.open = false;
                  }}
                  type="button"
                >
                  Simpan
                </button>
              </div>
            </div>
          </details>
        </div>
        {selectedMenus.length > 0 ? (
          <div
            aria-label="Pilihan menu"
            className="flex flex-wrap items-center gap-2 border-b border-line bg-[#f8f9f8] px-3 py-2 text-xs"
            role="group"
          >
            <span aria-live="polite" className="mr-1 font-medium text-ink">
              {showSelectedOnly
                ? `Menampilkan ${selectedMenus.length} yang dipilih`
                : `${selectedMenus.length} dipilih`}
            </span>
            <button
              className="inline-flex h-7 items-center rounded-full border border-line bg-white px-3 font-medium text-ink hover:bg-[#f5f7f5] active:bg-[#eef0ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              onClick={() => {
                setSelectedIds([]);
                setShowSelectedOnly(false);
              }}
              type="button"
            >
              Batalkan pilihan
            </button>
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
              <span>Tampilkan yang dipilih</span>
            </label>
          </div>
        ) : null}

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[1040px] border-separate border-spacing-0 text-left text-[13px]">
            <caption className="sr-only">Menu katering Sajiola</caption>
            <thead>
              <tr className="bg-[#f3f4f3] text-muted">
                <th className="w-10 rounded-l-lg px-3 py-2.5" scope="col">
                  <input
                    aria-checked={sebagianTerpilih ? "mixed" : semuaTerpilih}
                    aria-label="Pilih semua menu yang ditampilkan"
                    checked={semuaTerpilih}
                    className="size-4 cursor-pointer accent-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={displayedMenus.length === 0}
                    onChange={toggleSelectAll}
                    ref={selectAllRef}
                    type="checkbox"
                  />
                </th>
                <th className="w-14 px-2 py-2.5" scope="col">
                  <span className="sr-only">Foto</span>
                </th>
                <SortHeader column="name" label="Menu" onSort={urutkan} sort={sort} />
                {columns.status ? (
                  <SortHeader column="status" label="Status" onSort={urutkan} sort={sort} />
                ) : null}
                {columns.stock ? (
                  <SortHeader
                    column="stock"
                    label="Porsi tersedia"
                    onSort={urutkan}
                    sort={sort}
                  />
                ) : null}
                {columns.category ? (
                  <SortHeader column="category" label="Kategori" onSort={urutkan} sort={sort} />
                ) : null}
                {columns.service ? (
                  <SortHeader column="service" label="Layanan" onSort={urutkan} sort={sort} />
                ) : null}
                {columns.portion ? (
                  <SortHeader
                    column="portion"
                    label="Ukuran porsi"
                    onSort={urutkan}
                    sort={sort}
                  />
                ) : null}
                {columns.price ? (
                    <SortHeader column="price" label="Harga" onSort={urutkan} sort={sort} />
                ) : null}
              </tr>
            </thead>
            <tbody>
              {!ready ? (
                <tr>
                  <td
                    className="h-36 border-b border-line text-center text-sm text-muted"
                    colSpan={3 + tableColumns.filter((column) => columns[column.id]).length}
                    role="status"
                  >
                    Memuat menu…
                  </td>
                </tr>
              ) : displayedMenus.length === 0 ? (
                <tr>
                  <td
                    className="h-44 text-center"
                    colSpan={3 + tableColumns.filter((column) => columns[column.id]).length}
                  >
                    {menus.length === 0 ? (
                      <>
                        <p className="text-base font-medium text-ink">Belum ada menu</p>
                        <p className="mt-1 text-sm text-muted">
                          Tambahkan menu untuk mulai mengelola katalog.
                        </p>
                      </>
                    ) : showSelectedOnly ? (
                      <p className="text-sm text-muted">Belum ada menu yang dipilih.</p>
                    ) : (
                      <p className="text-sm text-muted">
                        Tidak ada menu yang cocok. Ubah pencarian atau filter.
                      </p>
                    )}
                  </td>
                </tr>
              ) : (
                displayedMenus.map((menu) => {
                  const portionCount = menuStockAt(menu, locationId);
                  return (
                    <tr
                      className="cursor-pointer hover:bg-[#fafbfa]"
                      key={menu.id}
                      onClick={(event) => {
                        if (
                          event.target instanceof Element &&
                          event.target.closest("a, button, input")
                        ) {
                          return;
                        }
                        router.push(`/dashboard/menu/${menu.id}`);
                      }}
                    >
                      <td className="border-b border-line px-3 py-3">
                        <input
                          aria-label={`Pilih ${menu.name}`}
                          checked={selectedIds.includes(menu.id)}
                          className="size-4 cursor-pointer accent-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                          onChange={() => toggleSelection(menu.id)}
                          type="checkbox"
                        />
                      </td>
                      <td className="border-b border-line px-2 py-2">
                        {menu.imageDataUrl ? (
                          <Image
                            alt=""
                            className="size-11 rounded-lg bg-[#f5f6f5] object-cover"
                            height={44}
                            src={menu.imageDataUrl}
                            unoptimized
                            width={44}
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="grid size-11 place-items-center rounded-lg bg-[#f5f6f5] text-muted"
                          >
                            <HugeiconsIcon
                              color="currentColor"
                              icon={RiceBowl01Icon}
                              size={20}
                              strokeWidth={1.5}
                            />
                          </span>
                        )}
                      </td>
                      <td className="border-b border-line px-3 py-3">
                        <Link
                          className="font-medium text-ink no-underline hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent"
                          href={`/dashboard/menu/${menu.id}`}
                        >
                          {menu.name}
                        </Link>
                      </td>
                      {columns.status ? (
                        <td className="border-b border-line px-3 py-3">
                          <span className="inline-flex rounded-md bg-[#f0f1f0] px-2 py-1 text-xs text-ink">
                            {menu.status}
                          </span>
                        </td>
                      ) : null}
                      {columns.stock ? (
                        <td
                          className="border-b border-line px-3 py-3"
                          title={location ? `Lokasi ${location.name}` : undefined}
                        >
                          <span className={portionCount === 0 ? "text-[#c5280c]" : "text-ink"}>
                            {portionCount === null ? "Tidak dilacak" : `${portionCount} porsi tersedia`}
                          </span>
                        </td>
                      ) : null}
                      {columns.category ? (
                        <td className="border-b border-line px-3 py-3 text-ink">
                          {categoryNames.get(menu.categoryId) || "Tanpa kategori"}
                        </td>
                      ) : null}
                      {columns.service ? (
                        <td className="border-b border-line px-3 py-3 text-ink">
                          {menu.service}
                        </td>
                      ) : null}
                      {columns.portion ? (
                        <td className="border-b border-line px-3 py-3 text-ink">
                          {menu.portionLabel}
                        </td>
                      ) : null}
                      {columns.price ? (
                      <td className="whitespace-nowrap border-b border-line px-3 py-3 text-ink">
                          {menu.variants.length ? "Mulai " : ""}{formatRupiah(menuStartingPrice(menu))}
                        </td>
                      ) : null}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
      <Dialog
        buka={previewOpen}
        judul="Lihat sebagai"
        onTutup={() => setPreviewOpen(false)}
      >
        {menus.filter((menu) => menu.status === "Aktif").length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">
            Belum ada menu aktif untuk ditampilkan.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-line border-y border-line">
            {menus
              .filter((menu) => menu.status === "Aktif")
              .flatMap((menu) =>
                menu.variants.length
                  ? menu.variants.map((variant) => ({ menu, variant }))
                  : [{ menu, variant: undefined }],
              )
              .map(({ menu, variant }) => {
                const price = variant?.price ?? menuStartingPrice(menu);
                return (
                <article className="flex items-center gap-3 py-3" key={`${menu.id}-${variant?.id ?? "menu"}`}>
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
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{menu.name}</p>
                    <p className="truncate text-xs text-muted">
                      {variant ? `${menu.optionName}: ${variant.label}` : menu.portionLabel}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    {menu.compareAtPrice && menu.compareAtPrice > price ? (
                      <p className="text-xs text-muted line-through">{formatRupiah(menu.compareAtPrice)}</p>
                    ) : null}
                    <p className="whitespace-nowrap text-sm font-medium text-ink">
                      {formatRupiah(price)}
                    </p>
                    {unitPriceText(menu, price) ? <p className="mt-0.5 text-[11px] text-muted">{unitPriceText(menu, price)}</p> : null}
                  </div>
                </article>
                );
              })}
          </div>
        )}
      </Dialog>
      <Dialog
        buka={Boolean(importPreview)}
        footer={
          <>
            <button
              className="inline-flex h-8 items-center justify-center rounded-full border border-line bg-white px-3 text-sm font-medium text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              onClick={() => setImportPreview(null)}
              type="button"
            >
              Batal
            </button>
            <button
              className="inline-flex h-8 items-center justify-center rounded-full bg-black px-3 text-sm font-medium text-white hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!importPreview || importPreview.rows.length === 0 || importPreview.errors.length > 0}
              onClick={applyImport}
              type="button"
            >
              {importPreview ? `Impor ${importPreview.rows.length} menu` : "Impor"}
            </button>
          </>
        }
        judul="Impor menu dari CSV"
        onTutup={() => setImportPreview(null)}
      >
        {importPreview ? (
          <div className="space-y-3">
            <p className="text-sm text-ink">
              File: <span className="font-medium">{importPreview.fileName}</span>
            </p>
            {importPreview.errors.length > 0 ? (
              <div
                className="rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]"
                role="alert"
              >
                <p className="font-medium">
                  {importPreview.errors.length} masalah ditemukan. Tidak ada menu yang akan diimpor.
                </p>
                <ul className="mt-1 list-inside list-disc">
                  {importPreview.errors.slice(0, 5).map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-lg border border-line bg-[#f8f9f8] px-3 py-3 text-sm text-ink">
                  <p>{importPreview.rows.length} menu siap ditambahkan.</p>
                  <p className="mt-1 text-xs leading-4 text-muted">
                    Menu akan ditambahkan tanpa mengubah menu yang sudah ada. Stok
                    setiap lokasi dan pilihan dimulai dari 0; foto tidak termasuk dalam CSV.
                  </p>
                </div>
                <div className="overflow-x-auto rounded-lg border border-line">
                  <table className="w-full min-w-[420px] text-left text-xs">
                    <caption className="sr-only">Contoh menu yang akan diimpor</caption>
                    <thead className="bg-[#f8f9f8] text-muted">
                      <tr>
                        <th className="px-3 py-2 font-medium" scope="col">Menu</th>
                        <th className="px-3 py-2 font-medium" scope="col">Layanan</th>
                        <th className="px-3 py-2 font-medium" scope="col">Harga</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importPreview.rows.slice(0, 5).map((row, index) => (
                        <tr className="border-t border-line" key={`${row.name}-${index}`}>
                          <td className="max-w-48 truncate px-3 py-2 text-ink">{row.name}</td>
                          <td className="px-3 py-2 text-ink">{row.service}</td>
                          <td className="whitespace-nowrap px-3 py-2 text-ink">
                            {formatRupiah(row.price)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {importPreview.rows.length > 5 ? (
                    <p className="border-t border-line px-3 py-2 text-xs text-muted">
                      dan {importPreview.rows.length - 5} menu lainnya
                    </p>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}
