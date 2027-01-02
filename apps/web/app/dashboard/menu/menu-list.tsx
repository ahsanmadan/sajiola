"use client";

import {
  Add01Icon,
  ArrowUpDownIcon,
  ArchiveIcon,
  Cancel01Icon,
  ChevronDownIcon,
  Delete01Icon,
  Download01Icon,
  EyeIcon,
  Layout3ColumnIcon,
  MoreHorizontalIcon,
  PencilEdit02Icon,
  RiceBowl01Icon,
  Search01Icon,
  Upload01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import {
  gayaMelayang,
  gayaTombolLain,
  gayaTombolUtama,
  KonfirmasiDiTempat,
} from "../components/bagian-formulir";
import { PanelSamping } from "../components/panel-samping";
import { Popover as AnimatePopover } from "@animate-ui/react/primitives/radix-ui";
import { MuatLagi, useBertahap } from "../components/bertahap";
import { DashboardSelect } from "../components/dashboard-select";
import { ViewAsBar, ViewAsTable, type ViewAs } from "./menu-view-as";
import { DaftarKosong } from "../components/daftar-kosong";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { MenuNavigation } from "./menu-navigation";
import { useMenuCatalog, type MenuRecord, type MenuService, type MenuStatus } from "./menu-catalog";
import { calculateUnitPrice, formatRupiah, menuDescriptionText } from "./menu-utils";
import { exportMenuCsv, parseMenuCsv, type MenuCsvRow } from "./menu-csv";
import { BarisRangkaMenu, Tulang } from "../components/rangka";
import { GarisTab } from "../components/segmen";

type StatusFilter = "Semua" | "Habis" | MenuStatus;
type ServiceFilter = "Semua layanan" | MenuService;
type SortKey = "name" | "stock" | "category" | "price";
type SortState = { key: SortKey; direction: "asc" | "desc" };
type TableColumn = "status" | "stock" | "category" | "service" | "portion" | "price";
type ImportPreview = { fileName: string; rows: MenuCsvRow[]; errors: string[] };
type MenuBulkDialogMode = "edit" | "delete" | null;

const statusFilters: StatusFilter[] = ["Semua", "Aktif", "Habis", "Draf", "Tidak terdaftar"];
const urutanMenu: (SortState & { label: string })[] = [
  { key: "name", direction: "asc", label: "Nama A ke Z" },
  { key: "name", direction: "desc", label: "Nama Z ke A" },
  { key: "stock", direction: "asc", label: "Porsi paling sedikit" },
  { key: "stock", direction: "desc", label: "Porsi paling banyak" },
  { key: "price", direction: "asc", label: "Harga terendah" },
  { key: "price", direction: "desc", label: "Harga tertinggi" },
  { key: "category", direction: "asc", label: "Kategori" },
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
const buttonMotion =
  "motion-safe:transition-[background-color,border-color,box-shadow,color,scale] motion-safe:duration-150 motion-safe:ease-out motion-safe:hover:scale-[1.015] motion-safe:active:scale-[0.98] disabled:scale-100";
const popupItemMotion =
  "motion-safe:transition-[background-color,color,scale] motion-safe:duration-150 motion-safe:ease-out motion-safe:active:scale-[0.98]";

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

const gayaKotakCentang =
  "col-start-1 row-start-1 size-[18px] cursor-pointer appearance-none rounded-md border border-[#8a8a86] bg-white checked:border-[#1a1a1a] checked:bg-[#1a1a1a] indeterminate:border-[#1a1a1a] indeterminate:bg-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 forced-colors:appearance-auto";
const tombolKepala =
  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-line bg-white px-2.5 text-xs font-normal text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40";
const pilihanMelayang = `flex h-7 w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 text-left text-xs leading-4 text-ink hover:bg-[#f5f6f5] focus-visible:outline-2 focus-visible:outline-accent max-md:h-11 max-md:text-sm ${popupItemMotion}`;
const tombolBilah =
  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 text-[13px] font-medium whitespace-nowrap text-white transition-[background-color,scale] duration-150 hover:bg-white/15 active:scale-95 focus-visible:outline-2 focus-visible:outline-white max-md:h-10 motion-reduce:transition-none";

/** Tanda centang di atas kotaknya, dan garis bila baru sebagian. */
function TandaCentang() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none col-start-1 row-start-1 size-3.5 stroke-white forced-colors:hidden"
      fill="none"
      viewBox="0 0 14 14"
    >
      <path
        className="opacity-0 group-has-checked/centang:opacity-100"
        d="M3 8L6 11L11 3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      />
      <path
        className="opacity-0 group-has-indeterminate/centang:opacity-100"
        d="M3 7H11"
        strokeLinecap="round"
        strokeWidth={2}
      />
    </svg>
  );
}

/** Foto menu di atas piring gelap. Tanpa foto, piring terang yang kosong. */
function PiringMenu({ src }: { src?: string }) {
  return (
    <span className={`relative z-[1] grid size-[76px] shrink-0 place-items-center @max-[300px]:size-14 rounded-full p-1 ${src ? "bg-[#2b2b2a]" : "bg-[#ececea]"} transition-[scale,rotate] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/baris:scale-[1.12] group-hover/baris:-rotate-6 motion-reduce:transition-none @3xl:size-[84px]`}>
      {src ? (
        <Image alt="" className="size-full rounded-full object-cover" height={76} src={src} unoptimized width={76} />
      ) : (
        <span className="grid size-[78%] place-items-center rounded-full bg-[#f8f8f7] text-[#8a8a86] shadow-[0_0_0_1px_#dededb]">
          <HugeiconsIcon aria-hidden="true" icon={RiceBowl01Icon} size={24} strokeWidth={1.5} />
        </span>
      )}
    </span>
  );
}

/** Dihafal supaya mencentang, menyaring, dan memuat lanjutannya tidak menggambar ulang semua baris. */
const BarisMenu = memo(function BarisMenu({
  menu,
  urutan,
  kategori,
  porsi,
  porsiTerbanyak,
  lokasi,
  columns,
  terpilih,
  onBuka,
  onPilih,
}: {
  menu: MenuRecord;
  urutan: number;
  kategori: string;
  porsi: number | null;
  porsiTerbanyak: number;
  lokasi?: string;
  columns: Record<TableColumn, boolean>;
  terpilih: boolean;
  onBuka: (id: string) => void;
  onPilih: (id: string) => void;
}) {
  const keterangan = [
    columns.category && kategori,
    columns.service && menu.service,
    columns.portion && menu.portionLabel,
  ].filter(Boolean);
  return (
    <li
      className={`group/baris relative flex min-h-[100px] [content-visibility:auto] [contain-intrinsic-size:auto_100px] cursor-pointer items-center gap-4 rounded-[20px] @max-3xl:-mx-2 @max-3xl:px-2 @max-[300px]:gap-3 before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-[#ebebe8] first:before:hidden @3xl:min-h-24 @3xl:gap-5 @3xl:px-3.5 ${
        terpilih ? "bg-[#f0f0ee]" : "hover:bg-[#f6f6f4]"
      } ${
        urutan < 8
          ? "transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] starting:translate-y-4 starting:opacity-0 motion-reduce:transition-none"
          : ""
      }`}
      onClick={(event) => {
        if (event.target instanceof Element && event.target.closest("a, button, input, label")) return;
        onBuka(menu.id);
      }}
      style={urutan < 8 ? { transitionDelay: `${urutan * 35}ms` } : undefined}
    >
      <label className="group/centang z-[2] grid size-11 shrink-0 cursor-pointer place-items-center @max-3xl:absolute @max-3xl:top-1 @max-3xl:left-0 @3xl:-mx-3.5">
        <input
          aria-label={`Pilih ${menu.name}`}
          checked={terpilih}
          className={gayaKotakCentang}
          onChange={() => onPilih(menu.id)}
          type="checkbox"
        />
        <TandaCentang />
      </label>
      <PiringMenu src={menu.imageDataUrl} />
      <div className="min-w-0 flex-1 @3xl:flex @3xl:items-center @3xl:gap-5">
        <div className="min-w-0 @3xl:flex-1">
          <Link
            className="line-clamp-2 text-[15px] leading-5 font-semibold tracking-[-0.01em] wrap-anywhere text-ink no-underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-accent @3xl:text-base"
            href={`/dashboard/menu/${menu.id}`}
          >
            {menu.name}
          </Link>
          {keterangan.length > 0 ? (
            <p className="mt-0.5 truncate text-[13px] leading-5 text-muted @max-3xl:hidden">{keterangan.join(", ")}</p>
          ) : null}
        </div>
        {columns.stock ? (
          <div
            className="text-[13px] leading-5 @max-3xl:mt-1 @3xl:w-40 @3xl:shrink-0"
            title={lokasi ? `Lokasi ${lokasi}` : undefined}
          >
            <span className={porsi === 0 ? "font-medium text-[#b42318]" : "text-ink"}>
              {porsi === null ? "Tidak dilacak" : porsi === 0 ? "Habis" : `${porsi} porsi`}
            </span>
            {porsi === null ? null : (
              <span aria-hidden="true" className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-[#e7e7e4] @max-3xl:hidden">
                <span
                  className="block h-full origin-left rounded-full bg-[#101010] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] starting:scale-x-0 motion-reduce:transition-none"
                  style={{ transform: `scaleX(${porsi / porsiTerbanyak})` }}
                />
              </span>
            )}
          </div>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-col-reverse items-end gap-2 @3xl:flex-row @3xl:items-center @3xl:gap-5">
        {columns.status ? (
          <span className="@3xl:w-[112px]">
            <span
              className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs whitespace-nowrap ${
                menu.status === "Aktif"
                  ? "bg-[#101010] text-white"
                  : menu.status === "Draf"
                    ? "bg-white text-ink shadow-[inset_0_0_0_1px_#c9c9c5]"
                    : "bg-[#e7e7e4] text-ink"
              }`}
            >
              {menu.status}
            </span>
          </span>
        ) : null}
        {columns.price ? (
          <span className="text-[15px] leading-5 font-semibold whitespace-nowrap text-ink tabular-nums transition-[translate] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none @3xl:w-44 @3xl:text-right @3xl:group-hover/baris:-translate-x-12">
            {menu.variants.length ? <span className="text-[13px] font-normal text-muted">Mulai </span> : null}
            {formatRupiah(menuStartingPrice(menu))}
          </span>
        ) : null}
      </div>
      {/* Petunjuk saja: menekan barisnya sudah membuka menu. */}
      <span
        aria-hidden="true"
        className="absolute right-3.5 hidden size-9 translate-x-2 place-items-center rounded-full bg-[#101010] text-white opacity-0 transition-[opacity,translate] duration-200 group-hover/baris:translate-x-0 group-hover/baris:opacity-100 motion-reduce:transition-none @3xl:grid"
      >
        <HugeiconsIcon icon={PencilEdit02Icon} size={16} strokeWidth={1.5} />
      </span>
    </li>
  );
});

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
    setMenusStatus,
    storageWarning,
  } = useMenuCatalog();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("Semua");
  const [service, setService] = useState<ServiceFilter>("Semua layanan");
  const [categoryId, setCategoryId] = useState("");
  const [locationId, setLocationId] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [columnsPopoverOpen, setColumnsPopoverOpen] = useState(false);
  const [sort, setSort] = useState<SortState>({ key: "name", direction: "asc" });
  const [columns, setColumns] = useState(defaultColumns);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [selectionCountOpen, setSelectionCountOpen] = useState(false);
  const [bulkActionsOpen, setBulkActionsOpen] = useState(false);
  const [bulkDialog, setBulkDialog] = useState<MenuBulkDialogMode>(null);
  const [viewAs, setViewAs] = useState<ViewAs | null>(null);
  const closeViewAs = useCallback(() => setViewAs(null), []);
  const openViewAs = () => {
    setSelectedIds([]);
    setViewAs((current) => (current ? null : { service: "Langganan", locationId }));
  };
  const [importPreview, setImportPreview] = useState<ImportPreview | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const selectAllRef = useRef<HTMLInputElement>(null);
  const importFileRef = useRef<HTMLInputElement>(null);
  const shouldReduceMotion = useReducedMotion();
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

  // Penanda yang ditekan pindah saat itu juga, baris-barisnya menyusul di belakang.
  const normalizedQuery = useDeferredValue(query.trim().toLocaleLowerCase("id-ID"));
  const statusDaftar = useDeferredValue(status);
  const sortDaftar = useDeferredValue(sort);
  const sortedMenus = useMemo(
    () =>
      [...menus].sort((left, right) => {
        const stockDifference =
          (menuStockAt(left, locationId) ?? 0) -
          (menuStockAt(right, locationId) ?? 0);
        let comparison = 0;
        switch (sortDaftar.key) {
          case "name":
            comparison = left.name.localeCompare(right.name, "id-ID");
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
          case "price":
            comparison = menuStartingPrice(left) - menuStartingPrice(right);
            break;
        }
        return sortDaftar.direction === "asc" ? comparison : -comparison;
      }),
    [categoryNames, locationId, menus, sortDaftar],
  );
  const visibleMenus = useMemo(
    () =>
      sortedMenus.filter((menu) => {
        const matchesSearch =
          !normalizedQuery ||
          `${menu.name} ${menuDescriptionText(menu.description)} ${menu.portionLabel} ${menu.sku} ${menu.barcodes.map((barcode) => barcode.value).join(" ")} ${menu.variants.map((variant) => variant.label).join(" ")}`
            .toLocaleLowerCase("id-ID")
            .includes(normalizedQuery);
        const matchesStatus =
          statusDaftar === "Semua" ||
          (statusDaftar === "Habis"
            ? menuStockAt(menu, locationId) === 0
            : statusDaftar === menu.status);
        const matchesService =
          service === "Semua layanan" || menu.service === service;
        const matchesCategory = !categoryId || menu.categoryId === categoryId;
        return matchesSearch && matchesStatus && matchesService && matchesCategory;
      }),
    [categoryId, locationId, normalizedQuery, service, sortedMenus, statusDaftar],
  );

  const jumlahMenu = useMemo(
    () =>
      new Map(
        statusFilters.map((filter) => [
          filter,
          menus.filter((menu) =>
            filter === "Semua"
              ? true
              : filter === "Habis"
                ? menuStockAt(menu, locationId) === 0
                : menu.status === filter,
          ).length,
        ]),
      ),
    [locationId, menus],
  );
  /** Batang porsi dibandingkan dengan menu yang porsinya paling banyak. */
  const porsiTerbanyak = useMemo(
    () => menus.reduce((banyak, menu) => Math.max(banyak, menuStockAt(menu, locationId) ?? 0), 1),
    [locationId, menus],
  );
  const terpilih = useMemo(() => new Set(selectedIds), [selectedIds]);
  const selectedMenus = useMemo(
    () => sortedMenus.filter((menu) => terpilih.has(menu.id)),
    [sortedMenus, terpilih],
  );
  // Tanpa pilihan, daftar "yang dipilih saja" hanya akan kosong.
  if (showSelectedOnly && terpilih.size === 0) setShowSelectedOnly(false);
  const semuaAktif = selectedMenus.every((menu) => menu.status === "Aktif");
  const bulkStatusAction = semuaAktif ? "Jadikan draf" : "Jadikan aktif";
  const displayedMenus = showSelectedOnly ? selectedMenus : visibleMenus;
  // Hanya jumlah baris yang digambar. Pilih semua dan aksi massal tetap memakai semuanya.
  const tahap = useBertahap(
    [normalizedQuery, statusDaftar, service, categoryId, showSelectedOnly, sortDaftar.key, sortDaftar.direction].join("|"),
  );
  const namaUrutan = urutanMenu.find(
    (pilihan) => pilihan.key === sort.key && pilihan.direction === sort.direction,
  )?.label;
  const semuaTerpilih =
    displayedMenus.length > 0 &&
    displayedMenus.every((menu) => terpilih.has(menu.id));
  const sebagianTerpilih =
    displayedMenus.some((menu) => terpilih.has(menu.id)) && !semuaTerpilih;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = sebagianTerpilih;
    }
  }, [sebagianTerpilih]);

  const toggleSelection = useCallback((id: string) => {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }, []);
  const bukaMenu = useCallback((id: string) => router.push(`/dashboard/menu/${id}`), [router]);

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

  function notifyMenuAction(action: string) {
    toast.warning(`${action} belum dihubungkan ke backend.`, {
      position: "top-center",
    });
    setBulkDialog(null);
  }

  function hapusPilihan() {
    setSelectedIds([]);
    setShowSelectedOnly(false);
    setSelectionCountOpen(false);
  }

  function ubahStatusTerpilih() {
    setMenusStatus(selectedMenus.map((menu) => menu.id), semuaAktif ? "Draf" : "Aktif");
    hapusPilihan();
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

  const tindakan = [
    { label: "Lihat sebagai", ikon: EyeIcon, jalankan: openViewAs, mati: false },
    { label: "Impor", ikon: Upload01Icon, jalankan: () => importFileRef.current?.click(), mati: viewAs !== null },
    { label: "Ekspor", ikon: Download01Icon, jalankan: exportSelected, mati: viewAs !== null },
  ];

  return (
    <div className="px-5 py-4 sm:px-6 sm:pb-5">
      <header className="kepala-lekat flex min-h-7 items-center justify-between gap-3 max-md:min-h-11">
        <DashboardPageHeading
          icon={
            <HugeiconsIcon
              aria-hidden="true"
              className="max-md:hidden"
              color="currentColor"
              icon={RiceBowl01Icon}
              size={20}
              strokeWidth={1.5}
            />
          }
          title={<span className="max-md:text-[26px] max-md:leading-8">Menu</span>}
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
            {tindakan.map(({ label, ikon, jalankan, mati }) => (
              <button className={tombolKepala} disabled={mati} key={label} onClick={jalankan} type="button">
                <HugeiconsIcon aria-hidden="true" color="currentColor" icon={ikon} size={14} strokeWidth={1.5} />
                {label}
              </button>
            ))}
          </div>
          <AnimatePopover.Root open={actionsOpen} onOpenChange={setActionsOpen}>
            <AnimatePopover.Trigger asChild>
              <button
                aria-expanded={actionsOpen}
                aria-label="Tindakan lainnya"
                className="grid size-7 cursor-pointer place-items-center rounded-full bg-[#f2f2f0] text-ink transition-colors hover:bg-[#e8e8e5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:size-11 motion-reduce:transition-none lg:hidden"
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" color="currentColor" icon={MoreHorizontalIcon} size={20} strokeWidth={1.8} />
              </button>
            </AnimatePopover.Trigger>
            <AnimatePopover.Portal>
              <AnimatePopover.Content
                align="end"
                className={`z-30 min-w-52 p-1.5 lg:hidden ${gayaMelayang}`}
                side="bottom"
                sideOffset={8}
              >
                {tindakan.map(({ label, ikon, jalankan, mati }) => (
                  <button
                    className={`${pilihanMelayang} disabled:cursor-not-allowed disabled:opacity-40`}
                    disabled={mati}
                    key={label}
                    onClick={() => {
                      setActionsOpen(false);
                      jalankan();
                    }}
                    type="button"
                  >
                    <HugeiconsIcon aria-hidden="true" color="currentColor" icon={ikon} size={18} strokeWidth={1.5} />
                    {label}
                  </button>
                ))}
              </AnimatePopover.Content>
            </AnimatePopover.Portal>
          </AnimatePopover.Root>
          <Link
            aria-label="Tambah menu"
            className="inline-flex h-7 items-center justify-center gap-1 rounded-full bg-gradient-to-b from-[#303030] to-[#202020] px-3 text-xs font-medium whitespace-nowrap text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.24)] no-underline transition-[scale] duration-150 hover:from-[#383838] hover:to-[#252525] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:h-11 max-md:gap-1.5 max-md:pr-5 max-md:pl-4 max-md:text-sm motion-reduce:transition-none"
            href="/dashboard/menu/baru"
          >
            <HugeiconsIcon aria-hidden="true" className="size-3.5 max-md:size-[18px]" color="currentColor" icon={Add01Icon} strokeWidth={1.8} />
            Tambah<span className="max-md:hidden"> menu</span>
          </Link>
        </div>
      </header>

      <MenuNavigation aktif="menu" />

      <div
        aria-label="Saring menu"
        className="-mx-5 mt-4 flex overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:mt-5 md:border-b md:border-line md:px-0"
        role="group"
      >
        {statusFilters.map((filter) => {
          const jumlah = jumlahMenu.get(filter) ?? 0;
          const aktif = status === filter;
          return (
            <button
              aria-pressed={aktif}
              className="group/angka relative flex min-w-[88px] flex-1 cursor-pointer flex-col pb-3 text-left whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent max-md:pr-4"
              key={filter}
              onClick={() => setStatus(filter)}
              type="button"
            >
              {aktif ? <GarisTab id="saring-menu" /> : null}
              <span className={`text-[13px] leading-5 ${aktif ? "font-medium text-ink" : "text-muted"}`}>{filter}</span>
              {ready ? (
                <span
                  className={`text-[40px] leading-[44px] font-semibold tracking-[-0.05em] tabular-nums transition-colors motion-reduce:transition-none max-md:text-[34px] max-md:leading-[38px] ${
                    filter === "Habis" && jumlah > 0
                      ? "text-[#b42318]"
                      : aktif
                        ? "text-ink"
                        : "text-[#8f8f8a] group-hover/angka:text-ink"
                  }`}
                >
                  {jumlah}
                </span>
              ) : (
                <Tulang className="my-1.5 h-8 w-9 max-md:h-[26px]" />
              )}
            </button>
          );
        })}
      </div>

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

      <section aria-busy={!ready} aria-label="Daftar menu" className="@container mt-4">
        <div className="relative z-20 flex h-11 items-center gap-2 rounded-full bg-[#f3f3f1] pr-1 pl-4 focus-within:shadow-[0_0_0_2px_#101010] max-md:h-12">
          <AnimatePopover.Root open={filtersOpen} onOpenChange={setFiltersOpen}>
            <AnimatePopover.Anchor asChild>
              <div className="relative flex h-full min-w-0 flex-1 items-center gap-2.5">
                <HugeiconsIcon aria-hidden="true" className="shrink-0 text-muted" color="currentColor" icon={Search01Icon} size={17} strokeWidth={1.5} />
                <input
                  aria-controls="menu-filter-options"
                  aria-expanded={filtersOpen}
                  aria-label="Cari dan filter"
                  className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted max-md:text-base"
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
              </div>
            </AnimatePopover.Anchor>
            <AnimatePopover.Portal>
              <AnimatePopover.Content
                align="start"
                aria-label="Filter menu"
                className={`z-30 grid w-[min(420px,calc(100vw-48px))] gap-3 p-3 sm:grid-cols-2 ${gayaMelayang}`}
                id="menu-filter-options"
                onOpenAutoFocus={(event) => event.preventDefault()}
                side="bottom"
                sideOffset={4}
              >
                <label className="text-xs font-medium text-muted" htmlFor="menu-service-filter">
                  Layanan
                  <DashboardSelect
                    className="mt-1 w-full"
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
              </AnimatePopover.Content>
            </AnimatePopover.Portal>
          </AnimatePopover.Root>
          {viewAs ? null : (
            <AnimatePopover.Root open={columnsPopoverOpen} onOpenChange={setColumnsPopoverOpen}>
              <AnimatePopover.Trigger asChild>
                <button
                  aria-expanded={columnsPopoverOpen}
                  aria-label="Opsi tampilan"
                  className="grid size-9 shrink-0 max-md:size-11 cursor-pointer place-items-center rounded-full text-ink hover:bg-[#f5f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  type="button"
                >
                  <HugeiconsIcon
                    aria-hidden="true"
                    color="currentColor"
                    icon={Layout3ColumnIcon}
                    size={18}
                    strokeWidth={1.5}
                  />
                </button>
              </AnimatePopover.Trigger>
              <AnimatePopover.Portal>
                <AnimatePopover.Content
                  align="end"
                  className={`z-30 grid min-w-48 gap-2 p-3 ${gayaMelayang}`}
                  side="bottom"
                  sideOffset={4}
                >
                  <p className="text-xs font-semibold text-ink">Yang ditampilkan</p>
                  {tableColumns.map((column) => (
                    <label className="flex min-h-7 items-center gap-2 text-xs leading-4 text-ink max-md:min-h-11 max-md:text-sm" key={column.id}>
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
                      className="inline-flex h-7 items-center rounded-full bg-black px-3 text-xs leading-4 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={!columnsChanged}
                      onClick={() => setColumnsPopoverOpen(false)}
                      type="button"
                    >
                      Simpan
                    </button>
                  </div>
                </AnimatePopover.Content>
              </AnimatePopover.Portal>
            </AnimatePopover.Root>
          )}
        </div>

        {viewAs || (ready && menus.length === 0) ? null : (
          <div className="mt-3 flex h-9 items-center justify-between gap-3 text-[13px] max-md:h-11">
            <label className="group/centang flex h-full cursor-pointer items-center gap-2.5 pl-3.5 text-muted select-none hover:text-ink @max-3xl:pl-1.5">
              <span className="grid place-items-center">
                <input
                  aria-checked={sebagianTerpilih ? "mixed" : semuaTerpilih}
                  checked={semuaTerpilih}
                  className={gayaKotakCentang}
                  disabled={displayedMenus.length === 0}
                  onChange={toggleSelectAll}
                  ref={selectAllRef}
                  type="checkbox"
                />
                <TandaCentang />
              </span>
              Pilih semua
            </label>
            <AnimatePopover.Root open={sortOpen} onOpenChange={setSortOpen}>
              <AnimatePopover.Trigger asChild>
                <button
                  aria-expanded={sortOpen}
                  aria-label={`Urutkan: ${namaUrutan}`}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-ink transition-colors hover:bg-[#f3f3f1] focus-visible:outline-2 focus-visible:outline-accent max-md:h-11 motion-reduce:transition-none"
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" color="currentColor" icon={ArrowUpDownIcon} size={15} strokeWidth={1.5} />
                  {namaUrutan}
                </button>
              </AnimatePopover.Trigger>
              <AnimatePopover.Portal>
                <AnimatePopover.Content
                  align="end"
                  aria-label="Urutkan menu"
                  className={`z-30 min-w-52 p-1.5 ${gayaMelayang}`}
                  side="bottom"
                  sideOffset={4}
                >
                  {urutanMenu.map(({ label, ...pilihan }) => (
                    <button
                      aria-pressed={label === namaUrutan}
                      className={`${pilihanMelayang} aria-pressed:bg-[#f0f0ee] aria-pressed:font-medium`}
                      key={label}
                      onClick={() => {
                        setSort(pilihan);
                        setSortOpen(false);
                      }}
                      type="button"
                    >
                      {label}
                    </button>
                  ))}
                </AnimatePopover.Content>
              </AnimatePopover.Portal>
            </AnimatePopover.Root>
          </div>
        )}

        {viewAs ? (
          <ViewAsTable
            categoryNames={categoryNames}
            menus={visibleMenus.slice(0, tahap.banyak)}
            price={(menu) => `${menu.variants.length ? "Mulai " : ""}${formatRupiah(menuStartingPrice(menu))}`}
            stockAt={(menu) => menuStockAt(menu, viewAs.locationId) ?? 0}
            view={viewAs}
          />
        ) : !ready ? (
          <BarisRangkaMenu label="Memuat menu" />
        ) : menus.length === 0 ? null : displayedMenus.length === 0 ? (
          <div className="grid min-h-52 place-content-center justify-items-center gap-3 text-center">
            <p className="text-sm text-muted">Tidak ada menu yang cocok.</p>
            <button
              className={gayaTombolLain}
              onClick={() => {
                setQuery("");
                setStatus("Semua");
                setService("Semua layanan");
                setCategoryId("");
                setShowSelectedOnly(false);
              }}
              type="button"
            >
              Tampilkan semua menu
            </button>
          </div>
        ) : (
          <ul className="mt-1">
            {displayedMenus.slice(0, tahap.banyak).map((menu, i) => (
              <BarisMenu
                columns={columns}
                kategori={categoryNames.get(menu.categoryId) || "Tanpa kategori"}
                key={menu.id}
                lokasi={location?.name}
                menu={menu}
                onBuka={bukaMenu}
                onPilih={toggleSelection}
                porsi={menuStockAt(menu, locationId)}
                porsiTerbanyak={porsiTerbanyak}
                terpilih={terpilih.has(menu.id)}
                urutan={Math.min(i, 8)}
              />
            ))}
          </ul>
        )}
        <MuatLagi {...tahap} semua={viewAs ? visibleMenus.length : displayedMenus.length} />
        {ready && !viewAs && menus.length === 0 ? (
          <DaftarKosong
            aksi={{ label: "Tambah menu", href: "/dashboard/menu/baru" }}
            gambar="/assets/sajiola-empty-menu.svg"
            judul="Belum ada menu"
            keterangan="Tambahkan menu untuk mulai mengelola katalog."
          />
        ) : null}
        <AnimatePresence onExitComplete={() => setBulkDialog(null)}>
          {selectedMenus.length > 0 ? (
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="pointer-events-none sticky bottom-[calc(var(--nav-ponsel,0px)+0.5rem)] md:bottom-4 z-30 mt-4 flex justify-center"
              exit={{ opacity: 0, y: shouldReduceMotion ? 0 : 20, transition: { duration: 0.16 } }}
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 26 }}
              key="menu-selection-toolbar"
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              {bulkDialog === "delete" ? (
                <div className={`pointer-events-auto flex w-full max-w-[560px] px-4 py-1.5 ${gayaMelayang}`}>
                  <KonfirmasiDiTempat
                    idPemicu="tindakan-menu-massal"
                    judul={`Hapus ${selectedMenus.length} menu?`}
                    keterangan="Masih pratinjau. Data menu dan porsi belum berubah."
                    label="Hapus menu"
                    onBatal={() => setBulkDialog(null)}
                    onSetuju={() => notifyMenuAction("Hapus menu")}
                  />
                </div>
              ) : (
                <div
                  aria-label="Pilihan menu"
                  className="pointer-events-auto flex max-w-full items-center rounded-full bg-[#101010] p-1 shadow-[0_10px_30px_rgba(0,0,0,0.26)]"
                  role="group"
                >
                  <AnimatePopover.Root open={selectionCountOpen} onOpenChange={setSelectionCountOpen}>
                    <AnimatePopover.Trigger asChild>
                      <button aria-expanded={selectionCountOpen} className={`${tombolBilah} tabular-nums`} type="button">
                        {selectedMenus.length} dipilih
                        <HugeiconsIcon aria-hidden="true" color="currentColor" icon={ChevronDownIcon} size={14} strokeWidth={1.5} />
                      </button>
                    </AnimatePopover.Trigger>
                    <AnimatePopover.Portal>
                      <AnimatePopover.Content
                        align="start"
                        className={`z-30 min-w-52 p-1.5 ${gayaMelayang}`}
                        side="top"
                        sideOffset={8}
                      >
                        <button
                          aria-pressed={showSelectedOnly}
                          className={pilihanMelayang}
                          onClick={() => {
                            setShowSelectedOnly(!showSelectedOnly);
                            setSelectionCountOpen(false);
                          }}
                          type="button"
                        >
                          {showSelectedOnly ? "Tampilkan semua menu" : "Tampilkan yang dipilih saja"}
                        </button>
                      </AnimatePopover.Content>
                    </AnimatePopover.Portal>
                  </AnimatePopover.Root>
                  <button className={tombolBilah} onClick={ubahStatusTerpilih} type="button">
                    {bulkStatusAction}
                  </button>
                  <button className={`${tombolBilah} max-md:hidden`} onClick={() => setBulkDialog("edit")} type="button">
                    Edit massal
                  </button>
                  <AnimatePopover.Root open={bulkActionsOpen} onOpenChange={setBulkActionsOpen}>
                    <AnimatePopover.Trigger asChild>
                      <button
                        aria-expanded={bulkActionsOpen}
                        aria-label="Tindakan lainnya"
                        className={`${tombolBilah} w-8 justify-center px-0! max-md:w-10`}
                        id="tindakan-menu-massal"
                        title="Tindakan lainnya"
                        type="button"
                      >
                        <HugeiconsIcon aria-hidden="true" color="currentColor" icon={MoreHorizontalIcon} size={18} strokeWidth={1.5} />
                      </button>
                    </AnimatePopover.Trigger>
                    <AnimatePopover.Portal>
                      <AnimatePopover.Content
                        align="end"
                        className={`z-30 max-h-[min(420px,calc(100dvh-8rem))] min-w-64 overflow-y-auto p-1.5 ${gayaMelayang}`}
                        side="top"
                        sideOffset={8}
                      >
                        <button
                          className={`${pilihanMelayang} md:hidden`}
                          onClick={() => {
                            setBulkActionsOpen(false);
                            setBulkDialog("edit");
                          }}
                          type="button"
                        >
                          Edit massal
                        </button>
                        {[
                          ["Arsipkan menu", "Batalkan pencantuman menu", "Hapus menu"],
                          ["Sertakan di saluran penjualan", "Kecualikan dari saluran penjualan", "Sertakan di katalog", "Kecualikan dari katalog"],
                          ["Tambahkan tag", "Hapus tag"],
                          ["Tambahkan ke koleksi", "Hapus dari koleksi"],
                        ].map((group, groupIndex) => (
                          <div className={groupIndex ? "mt-1 border-t border-line pt-1" : ""} key={groupIndex}>
                            {group.map((action) => (
                              <button
                                className={`flex h-7 max-md:h-11 w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 text-left text-xs leading-4 ${
                                  action === "Hapus menu"
                                    ? "text-[#b42318] hover:bg-[#fff2f0]"
                                    : "text-ink hover:bg-[#f2f2f2]"
                                } focus-visible:outline-2 focus-visible:outline-accent ${popupItemMotion}`}
                                key={action}
                                onClick={() => {
                                  setBulkActionsOpen(false);
                                  if (action === "Hapus menu") setBulkDialog("delete");
                                  else notifyMenuAction(action);
                                }}
                                type="button"
                              >
                                {action === "Arsipkan menu" ? (
                                  <HugeiconsIcon aria-hidden="true" className="shrink-0" color="currentColor" icon={ArchiveIcon} size={14} strokeWidth={1.5} />
                                ) : action === "Hapus menu" ? (
                                  <HugeiconsIcon aria-hidden="true" className="shrink-0" color="currentColor" icon={Delete01Icon} size={14} strokeWidth={1.5} />
                                ) : null}
                                {action}
                              </button>
                            ))}
                          </div>
                        ))}
                      </AnimatePopover.Content>
                    </AnimatePopover.Portal>
                  </AnimatePopover.Root>
                  <button
                    aria-label="Batalkan pilihan"
                    className={`${tombolBilah} w-8 justify-center px-0! max-md:w-10`}
                    onClick={hapusPilihan}
                    title="Batalkan pilihan"
                    type="button"
                  >
                    <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Cancel01Icon} size={16} strokeWidth={1.5} />
                  </button>
                </div>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </section>
      <ViewAsBar locations={locations} onChange={setViewAs} onClose={closeViewAs} view={viewAs} />
      <PanelSamping
        buka={Boolean(importPreview)}
        footer={
          <>
            <button
              className={gayaTombolLain}
              onClick={() => setImportPreview(null)}
              type="button"
            >
              Batal
            </button>
            <button
              className={gayaTombolUtama}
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
      </PanelSamping>
      <PanelSamping
        buka={bulkDialog === "edit"}
        lebar
        footer={
          <>
            <button
              className={gayaTombolLain}
              onClick={() => setBulkDialog(null)}
              type="button"
            >
              Batal
            </button>
            <button
              className={gayaTombolUtama}
              onClick={() => notifyMenuAction("Edit massal")}
              type="button"
            >
              Simpan perubahan
            </button>
          </>
        }
        judul={`Edit massal ${selectedMenus.length} menu`}
        onTutup={() => setBulkDialog(null)}
      >
        <p className="mb-3 text-sm text-muted">Preview editor. Penyimpanan perubahan akan dihubungkan ke backend.</p>
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead className="bg-[#f3f4f3] text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">Menu</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 font-medium">Kategori</th>
                <th className="px-3 py-2 font-medium">Layanan</th>
                <th className="px-3 py-2 font-medium">Ukuran porsi</th>
                <th className="px-3 py-2 font-medium">Harga</th>
                <th className="px-3 py-2 font-medium">Porsi tersedia</th>
              </tr>
            </thead>
            <tbody>
              {selectedMenus.map((menu) => (
                <tr className="border-t border-line" key={menu.id}>
                  <td className="max-w-48 truncate px-3 py-2 text-ink">{menu.name}</td>
                  <td className="px-3 py-2 text-ink">{menu.status}</td>
                  <td className="px-3 py-2 text-ink">{categoryNames.get(menu.categoryId) || "Tanpa kategori"}</td>
                  <td className="px-3 py-2 text-ink">{menu.service}</td>
                  <td className="px-3 py-2 text-ink">{menu.portionLabel}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-ink">{formatRupiah(menuStartingPrice(menu))}</td>
                  <td className="px-3 py-2 text-ink">{menuStockAt(menu, locationId) ?? "Tidak dilacak"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </PanelSamping>
    </div>
  );
}
