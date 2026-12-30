"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Popover as AnimatePopover } from "@animate-ui/react/primitives/radix-ui";
import {
  Add01Icon,
  ArrowUpDownIcon,
  ArrowLeft01Icon,
  Cancel01Icon,
  ChevronDownIcon,
  ChevronUpIcon,
  CheckIcon,
  Copy01Icon,
  Delete01Icon,
  FilterHorizontalIcon,
  HierarchyIcon,
  Image01Icon,
  GridViewIcon,
  ListViewIcon,
  MoreHorizontalIcon,
  Search01Icon,
  SidebarLeftIcon,
  UnfoldMoreIcon,
  ViewIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Dialog } from "@/components/animate-ui/dialog";
import { DashboardSelect } from "../components/dashboard-select";
import { useMenuCatalog, type MenuCollectionCondition, type MenuCollectionRecord, type MenuRecord } from "./menu-catalog";

const MenuDescriptionEditor = dynamic(() => import("./menu-description-editor"), {
  ssr: false,
});

type CollectionFields = Omit<MenuCollectionRecord, "id">;
type CollectionStatusFilter = "Aktif" | "Draf" | "Tidak dicantumkan" | "Ditangguhkan";
type CollectionPopover =
  | "channels"
  | "template"
  | "item-filter"
  | "item-columns"
  | "item-sort"
  | "source"
  | "source-actions"
  | "header-actions"
  | null;

const buttonMotion =
  "motion-safe:transition-[background-color,border-color,box-shadow,color,scale] motion-safe:duration-150 motion-safe:ease-out motion-safe:hover:scale-[1.015] motion-safe:active:scale-[0.98] disabled:scale-100";
// Di ponsel tindakan ini pindah ke menu "Tindakan lainnya" supaya nama terbaca.
const tindakanKepala = [
  { label: "Duplikat", ikon: Copy01Icon, jalankan: () => toast.message("Duplikat koleksi belum dihubungkan ke backend.") },
  { label: "Lihat", ikon: ViewIcon, jalankan: () => toast.message("Pratinjau koleksi belum tersedia di prototipe.") },
  { label: "Hapus koleksi", ikon: Delete01Icon, jalankan: () => toast.warning("Hapus koleksi belum dihubungkan ke backend.") },
];

const popupItemMotion =
  "motion-safe:transition-[background-color,color,scale] motion-safe:duration-150 motion-safe:ease-out motion-safe:active:scale-[0.98]";

const collectionStatusFilters: CollectionStatusFilter[] = [
  "Aktif",
  "Draf",
  "Tidak dicantumkan",
  "Ditangguhkan",
];
const emptyCollection: CollectionFields = {
  title: "",
  description: "",
  channels: ["Online Store", "Point of Sale"],
  template: "Koleksi bawaan",
  conditions: [],
  match: "all",
  seoTitle: "",
  seoDescription: "",
  seoHandle: "",
};

const fieldLabels: Record<MenuCollectionCondition["field"], string> = {
  name: "Nama menu",
  status: "Status",
  category: "Kategori",
  service: "Layanan",
};

function slugify(value: string) {
  return value
    .toLocaleLowerCase("id-ID")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function menuValue(
  menu: MenuRecord,
  condition: MenuCollectionCondition,
  categories: ReturnType<typeof useMenuCatalog>["categories"],
) {
  if (condition.field === "name") return menu.name;
  if (condition.field === "status") return menu.status;
  if (condition.field === "service") return menu.service;
  return categories.find((category) => category.id === menu.categoryId)?.name ?? "";
}

function matchesCondition(
  menu: MenuRecord,
  condition: MenuCollectionCondition,
  categories: ReturnType<typeof useMenuCatalog>["categories"],
) {
  const expected = condition.value.trim().toLocaleLowerCase("id-ID");
  if (!expected) return false;
  const actual = menuValue(menu, condition, categories).toLocaleLowerCase("id-ID");
  return condition.operator === "contains" ? actual.includes(expected) : actual === expected;
}

export function MenuCollectionForm({ collectionId }: { collectionId?: string }) {
  const router = useRouter();
  const {
    categories,
    collectionRecords,
    menus,
    ready,
    saveCollection,
    storageWarning,
  } = useMenuCatalog();
  const [fields, setFields] = useState<CollectionFields>(emptyCollection);
  const [initialFields, setInitialFields] = useState<CollectionFields>(emptyCollection);
  const [selectedMenuIds, setSelectedMenuIds] = useState<string[]>([]);
  const [initialSelectedMenuIds, setInitialSelectedMenuIds] = useState<string[]>([]);
  const [originalTitle, setOriginalTitle] = useState<string>();
  const [initialized, setInitialized] = useState(false);
  const [missing, setMissing] = useState(false);
  const [titleError, setTitleError] = useState("");
  const [imageError, setImageError] = useState("");
  const [menuPickerOpen, setMenuPickerOpen] = useState(false);
  const [menuSearch, setMenuSearch] = useState("");
  const [seoEditing, setSeoEditing] = useState(false);
  const [itemView, setItemView] = useState<"grid" | "list">("grid");
  const [statusFilters, setStatusFilters] = useState<CollectionStatusFilter[]>(collectionStatusFilters);
  const [showStatusFilter, setShowStatusFilter] = useState(true);
  const [itemSort, setItemSort] = useState<"relevance" | "name">("relevance");
  const [itemColumns, setItemColumns] = useState<2 | 3 | 4>(4);
  const [itemsPerPage, setItemsPerPage] = useState(60);
  const [activePopover, setActivePopover] = useState<CollectionPopover>(null);
  const stickyHeaderSentinelRef = useRef<HTMLDivElement>(null);
  const [stickyHeaderRaised, setStickyHeaderRaised] = useState(false);

  useEffect(() => {
    const sentinel = stickyHeaderSentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) setStickyHeaderRaised(!entry.isIntersecting);
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!collectionId) {
      setFields(emptyCollection);
      setInitialFields(emptyCollection);
      setSelectedMenuIds([]);
      setInitialSelectedMenuIds([]);
      setOriginalTitle(undefined);
      setMissing(false);
      setInitialized(true);
      return;
    }
    const collection = collectionRecords.find((item) => item.id === collectionId);
    if (!collection) {
      setMissing(true);
      setInitialized(true);
      return;
    }
    setMissing(false);
    const { id: _id, ...recordFields } = collection;
    const memberIds = menus
      .filter((menu) =>
        menu.collections.some(
          (name) => name.toLocaleLowerCase("id-ID") === collection.title.toLocaleLowerCase("id-ID"),
        ),
      )
      .map((menu) => menu.id);
    setFields(recordFields);
    setInitialFields(recordFields);
    setOriginalTitle(collection.title);
    setSelectedMenuIds(memberIds);
    setInitialSelectedMenuIds(memberIds);
    setInitialized(true);
  }, [collectionId, collectionRecords, menus, ready]);

  const dirty =
    initialized &&
    (JSON.stringify(fields) !== JSON.stringify(initialFields) ||
      [...selectedMenuIds].sort().join("|") !== [...initialSelectedMenuIds].sort().join("|"));
  const collectionIndex = collectionRecords.findIndex((item) => item.id === collectionId);
  const previousCollection = collectionIndex > 0 ? collectionRecords[collectionIndex - 1] : undefined;
  const nextCollection =
    collectionIndex >= 0 && collectionIndex < collectionRecords.length - 1
      ? collectionRecords[collectionIndex + 1]
      : undefined;
  const conditionMenus = useMemo(
    () => {
      const conditions = fields.conditions.filter((condition) => condition.value.trim());
      return conditions.length
        ? menus.filter((menu) =>
            fields.match === "all"
              ? conditions.every((condition) => matchesCondition(menu, condition, categories))
              : conditions.some((condition) => matchesCondition(menu, condition, categories)),
          )
        : [];
    },
    [categories, fields.conditions, fields.match, menus],
  );
  const visibleMenus = useMemo(
    () =>
      menus.filter((menu) =>
        menu.name.toLocaleLowerCase("id-ID").includes(menuSearch.trim().toLocaleLowerCase("id-ID")),
      ),
    [menuSearch, menus],
  );
  const includedMenus = useMemo(() => {
    const ids = new Set([...selectedMenuIds, ...conditionMenus.map((menu) => menu.id)]);
    return menus.filter((menu) => ids.has(menu.id));
  }, [conditionMenus, menus, selectedMenuIds]);
  const filteredMenus = useMemo(() => {
    const filtered = includedMenus.filter(
      (menu) =>
        !showStatusFilter ||
        statusFilters.includes(
          menu.status === "Tidak terdaftar" ? "Tidak dicantumkan" : menu.status,
        ),
    );
    if (itemSort === "name") filtered.sort((left, right) => left.name.localeCompare(right.name, "id-ID"));
    return filtered;
  }, [includedMenus, itemSort, showStatusFilter, statusFilters]);
  const displayedMenus = filteredMenus.slice(0, itemsPerPage);

  function update<K extends keyof CollectionFields>(key: K, value: CollectionFields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  function updateCondition(id: string, changes: Partial<MenuCollectionCondition>) {
    update(
      "conditions",
      fields.conditions.map((condition) =>
        condition.id === id ? { ...condition, ...changes } : condition,
      ),
    );
  }

  function addCondition() {
    update("conditions", [
      ...fields.conditions,
      {
        id: crypto.randomUUID(),
        field: "name",
        operator: "contains",
        value: "",
      },
    ]);
  }

  function readImage(file?: File) {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setImageError("Gunakan gambar PNG, JPG, atau WebP.");
      return;
    }
    if (file.size > 400 * 1024) {
      setImageError("Ukuran gambar maksimal 400 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const imageDataUrl = typeof reader.result === "string" ? reader.result : undefined;
      if (!imageDataUrl) {
        setImageError("Gambar tidak dapat dibaca.");
        return;
      }
      setImageError("");
      setFields((current) => ({ ...current, imageDataUrl }));
    };
    reader.onerror = () => setImageError("Gambar tidak dapat dibaca.");
    reader.readAsDataURL(file);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = fields.title.trim();
    if (!title) {
      setTitleError("Masukkan nama koleksi.");
      return;
    }
    const record: MenuCollectionRecord = {
      ...fields,
      id: collectionId ?? "",
      title,
      seoHandle: fields.seoHandle.trim() || slugify(title),
    };
    if (!saveCollection(record, originalTitle, selectedMenuIds)) {
      setTitleError("Nama koleksi sudah digunakan atau tidak valid.");
      return;
    }
    toast.success(collectionId ? "Perubahan koleksi disimpan." : "Koleksi berhasil disimpan.", {
      position: "top-center",
    });
    router.push("/dashboard/menu/koleksi");
  }

  if (!ready || !initialized) {
    return <p className="px-5 py-10 text-center text-sm text-muted" role="status">Memuat koleksi…</p>;
  }

  if (missing) {
    return (
      <div className="px-5 py-10 sm:px-8">
        <h1 className="text-xl font-semibold text-ink">Koleksi tidak ditemukan</h1>
        <p className="mt-2 text-sm text-muted">Koleksi ini mungkin sudah tidak tersedia di penyimpanan browser.</p>
        <Link className="mt-4 inline-flex text-sm font-medium text-accent underline" href="/dashboard/menu/koleksi">
          Kembali ke Koleksi
        </Link>
      </div>
    );
  }

  return (
    <div className="px-5 pb-8 sm:px-4 sm:pb-8">
      <div className="pointer-events-none sticky top-2 z-50 h-0">
        <div
          aria-hidden={!dirty}
          aria-live={dirty ? "polite" : undefined}
          className={`absolute top-0 left-1/2 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${
            dirty
              ? "pointer-events-auto translate-y-0 opacity-100"
              : "pointer-events-none -translate-y-2 opacity-0"
          }`}
          inert={!dirty}
          role={dirty ? "status" : undefined}
        >
          <div className="flex w-max max-w-full items-center gap-1.5 rounded-full bg-[#101010] p-1 pl-3 text-white shadow-[0_12px_28px_rgba(0,0,0,0.24)]">
            <span className="min-w-0 truncate text-[13px] font-medium">Perubahan yang belum disimpan</span>
            <button
              className="inline-flex h-7 shrink-0 items-center rounded-full bg-[#303030] px-3 text-[13px] font-medium text-white transition-colors duration-100 hover:bg-[#3a3a3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              onClick={() => {
                setFields(initialFields);
                setSelectedMenuIds(initialSelectedMenuIds);
                setTitleError("");
                setImageError("");
              }}
              type="button"
            >
              Buang
            </button>
            <button
              aria-label="Simpan"
              className="inline-flex h-7 min-w-[64px] shrink-0 items-center justify-center rounded-full bg-white px-3 text-[13px] font-medium text-[#101010] transition-colors duration-100 hover:bg-[#e5e5e5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              form="menu-collection-form"
              type="submit"
            >
              Simpan
            </button>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="h-px -mb-px" ref={stickyHeaderSentinelRef} />
      <div
        className={`sticky top-0 z-40 bg-white pt-8 transition-shadow duration-150 motion-reduce:transition-none sm:pt-3 ${
          stickyHeaderRaised ? "shadow-[0_4px_10px_rgba(0,0,0,0.06)]" : ""
        }`}
      >
      <header className="flex h-8 items-center gap-2">
        <Link
          aria-label="Kembali ke Koleksi"
          className="group/back relative grid size-7 shrink-0 place-items-center rounded-full bg-white text-[#101010] shadow-[0_0_0_1px_rgba(0,0,0,0.07),0_2px_20px_rgba(0,0,0,0.03),0_5px_20px_rgba(0,0,0,0.03),0_8px_60px_rgba(0,0,0,0.03)] transition-[background-color,box-shadow] duration-0 ease-[cubic-bezier(0.2,0.8,0,1)] hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
          href="/dashboard/menu/koleksi"
        >
          <HugeiconsIcon aria-hidden="true" className="size-5" icon={ArrowLeft01Icon} size={20} strokeWidth={1.5} />
          <span aria-hidden="true" className="pointer-events-none absolute top-[calc(100%+2px)] left-1/2 z-50 flex h-7 min-w-10 -translate-x-1/2 items-center justify-center rounded-lg bg-[#101010] px-2 text-xs font-medium leading-4 text-white opacity-0 shadow-md transition-opacity duration-75 group-hover/back:opacity-100 motion-reduce:transition-none">
            Koleksi
          </span>
        </Link>
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-sm">
          <Link
            className="inline-flex h-7 items-center gap-1 rounded-full px-1 text-sm leading-5 text-[#4a4a4a] no-underline transition-colors duration-100 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
            href="/dashboard/menu/koleksi"
          >
            <span className="relative grid size-4 shrink-0 place-items-center">
              <HugeiconsIcon aria-hidden="true" icon={HierarchyIcon} size={16} strokeWidth={1.5} />
            </span>
            Koleksi
          </Link>
          <span aria-hidden="true" className="text-[#4a4a4a]">/</span>
          <h1 className="truncate text-sm leading-5 font-medium text-ink">
            {collectionId ? fields.title || "Koleksi" : "Tambah koleksi"}
          </h1>
        </nav>
        {collectionId ? (
          <div className="ml-auto flex items-center gap-1">
            {tindakanKepala.map(({ label, ikon, jalankan }) => (
              <button
                aria-label={label}
                className="grid size-8 place-items-center rounded-full border border-line text-[#4a4a4a] shadow-sm hover:bg-[#f7f7f7] max-sm:hidden"
                key={label}
                onClick={jalankan}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={ikon} size={16} strokeWidth={1.5} />
              </button>
            ))}
            <AnimatePopover.Root
              onOpenChange={(open) => setActivePopover(open ? "header-actions" : null)}
              open={activePopover === "header-actions"}
            >
              <AnimatePopover.Trigger asChild>
                <button
                  aria-label="Tindakan lainnya"
                  aria-expanded={activePopover === "header-actions"}
                  className="grid size-8 cursor-pointer place-items-center rounded-full border border-line text-[#4a4a4a] shadow-sm transition-colors duration-100 hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" icon={MoreHorizontalIcon} size={16} strokeWidth={1.5} />
                </button>
              </AnimatePopover.Trigger>
              <AnimatePopover.Portal>
                <AnimatePopover.Content
                  align="end"
                  className="z-50 grid min-w-44 gap-1 rounded-xl border border-line bg-white p-2 shadow-lg"
                  side="bottom"
                  sideOffset={4}
                >
                  {tindakanKepala.map(({ label, jalankan }) => (
                    <button
                      className="min-h-11 rounded-lg px-2.5 py-2 text-left text-sm text-ink transition-colors duration-100 hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-accent sm:hidden"
                      key={label}
                      onClick={() => {
                        setActivePopover(null);
                        jalankan();
                      }}
                      type="button"
                    >
                      {label}
                    </button>
                  ))}
                  {["Lihat aktivitas", "Arsipkan koleksi"].map((action) => (
                    <button
                      className="rounded-lg px-2.5 py-2 text-left text-sm text-ink transition-colors duration-100 hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-accent"
                      key={action}
                      onClick={() => {
                        setActivePopover(null);
                        toast.message(`${action} belum dihubungkan ke backend.`);
                      }}
                      type="button"
                    >
                      {action}
                    </button>
                  ))}
                </AnimatePopover.Content>
              </AnimatePopover.Portal>
            </AnimatePopover.Root>
            <div className="ml-1 flex h-8 overflow-hidden rounded-full border border-line bg-white shadow-sm">
              {previousCollection ? (
                <Link
                  aria-label="Koleksi sebelumnya"
                  className="grid size-8 place-items-center text-[#4a4a4a] hover:bg-[#f5f5f5]"
                  href={`/dashboard/menu/koleksi/${encodeURIComponent(previousCollection.id)}`}
                >
                  <HugeiconsIcon aria-hidden="true" icon={ChevronUpIcon} size={16} strokeWidth={1.5} />
                </Link>
              ) : (
                <button
                  aria-label="Koleksi sebelumnya"
                  className="grid size-8 place-items-center text-[#4a4a4a] opacity-40"
                  disabled
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" icon={ChevronUpIcon} size={16} strokeWidth={1.5} />
                </button>
              )}
              {nextCollection ? (
                <Link
                  aria-label="Koleksi berikutnya"
                  className="grid size-8 place-items-center text-[#4a4a4a] hover:bg-[#f5f5f5]"
                  href={`/dashboard/menu/koleksi/${encodeURIComponent(nextCollection.id)}`}
                >
                  <HugeiconsIcon aria-hidden="true" icon={ChevronDownIcon} size={16} strokeWidth={1.5} />
                </Link>
              ) : (
                <button
                  aria-label="Koleksi berikutnya"
                  className="grid size-8 place-items-center text-[#4a4a4a] opacity-40"
                  disabled
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" icon={ChevronDownIcon} size={16} strokeWidth={1.5} />
                </button>
              )}
            </div>
          </div>
        ) : null}
      </header>
      </div>

      {storageWarning ? (
        <p className="mx-auto mt-4 w-full max-w-[1320px] rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]" role="alert">
          {storageWarning}
        </p>
      ) : null}

      <form
        className="mx-auto mt-5 grid w-full max-w-[1320px] grid-cols-1 gap-4 px-5 sm:px-6 xl:grid-cols-[minmax(0,820px)_300px] xl:justify-center xl:gap-12"
        id="menu-collection-form"
        onSubmit={submit}
      >
        <div className="grid min-w-0 grid-cols-1 content-start gap-4">
          <section aria-label="Informasi koleksi" className="grid grid-cols-1 gap-4 sm:grid-cols-[128px_minmax(0,1fr)]">
            <div>
              <label
                className="grid aspect-square cursor-pointer place-items-center overflow-hidden rounded-[18px] border border-line bg-[#fafafa] text-center text-xs text-muted hover:bg-[#f5f5f5] focus-within:outline-2 focus-within:outline-accent"
                htmlFor="collection-image"
              >
                {fields.imageDataUrl ? (
                  <Image
                    alt=""
                    className="size-full object-cover"
                    height={128}
                    src={fields.imageDataUrl}
                    unoptimized
                    width={128}
                  />
                ) : (
                  <span className="grid justify-items-center gap-2 px-3">
                    <HugeiconsIcon aria-hidden="true" icon={Image01Icon} size={20} strokeWidth={1.5} />
                    Tambah gambar
                  </span>
                )}
              </label>
              <input
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                id="collection-image"
                onChange={(event) => {
                  readImage(event.target.files?.[0]);
                  event.currentTarget.value = "";
                }}
                type="file"
              />
              {fields.imageDataUrl ? (
                <button
                  className="mt-2 inline-flex items-center gap-1 text-xs text-muted underline hover:text-ink"
                  onClick={() => update("imageDataUrl", undefined)}
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" icon={Delete01Icon} size={13} strokeWidth={1.5} />
                  Hapus gambar
                </button>
              ) : null}
              {imageError ? <p className="mt-1 text-xs text-[#a33535]" role="alert">{imageError}</p> : null}
            </div>
            <div className="min-w-0">
              <label className="block text-[13px] leading-5 font-medium text-[#606060]" htmlFor="collection-title">
                Judul koleksi
              </label>
              <input
                aria-describedby={titleError ? "collection-title-error" : undefined}
                aria-invalid={Boolean(titleError)}
                autoComplete="off"
                className="mt-1 h-8 w-[calc(100%_+_16px)] -mx-2 rounded-xl border-0 bg-transparent px-2 py-0 text-2xl leading-8 font-medium text-[#101010] outline-none placeholder:text-[#606060] placeholder:opacity-100 transition-[background-color] duration-150 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:bg-[#f2f2f2] focus:bg-white focus:shadow-[0_2px_3px_-1px_rgba(0,0,0,0.04),0_3px_4px_-1.5px_rgba(0,0,0,0.04),0_4px_5px_-2px_rgba(0,0,0,0.04),0_0_0_1px_rgb(80_131_240),0_0_0_3px_rgba(53,115,246,0.06),0_4px_20px_2px_rgba(53,115,246,0.06),inset_0_0_8px_1px_rgba(53,115,246,0.05)]"
                id="collection-title"
                maxLength={80}
                onChange={(event) => {
                  update("title", event.target.value);
                  setTitleError("");
                }}
                placeholder="Nama koleksi"
                required
                value={fields.title}
              />
              {titleError ? <p className="mt-1 text-xs text-[#a33535]" id="collection-title-error" role="alert">{titleError}</p> : null}
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[13px] text-[#4a4a4a]">
                <AnimatePopover.Root
                  onOpenChange={(open) => setActivePopover(open ? "channels" : null)}
                  open={activePopover === "channels"}
                >
                  <AnimatePopover.Trigger asChild>
                    <button
                      aria-expanded={activePopover === "channels"}
                      className="h-7 cursor-pointer rounded-full px-2.5 text-[13px] text-[#4a4a4a] transition-colors duration-100 hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      type="button"
                    >
                      {fields.channels.length} saluran
                    </button>
                  </AnimatePopover.Trigger>
                  <AnimatePopover.Portal>
                    <AnimatePopover.Content
                      align="start"
                      className="z-30 grid w-56 gap-1 rounded-xl border border-line bg-white p-2.5 text-ink shadow-lg"
                      side="bottom"
                      sideOffset={4}
                    >
                      <p className="px-1 py-1 text-xs font-medium text-muted">Saluran penjualan</p>
                      {(["Online Store", "Point of Sale"] as const).map((channel) => (
                        <label className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm hover:bg-[#f5f5f5]" key={channel}>
                          <input
                            checked={fields.channels.includes(channel)}
                            onChange={(event) =>
                              update(
                                "channels",
                                event.target.checked
                                  ? [...fields.channels, channel]
                                  : fields.channels.filter((item) => item !== channel),
                              )
                            }
                            type="checkbox"
                          />
                          {channel}
                        </label>
                      ))}
                      <p className="border-t border-line px-1 pt-2 text-xs text-muted">Simulasi lokal; tidak menerbitkan ke saluran.</p>
                    </AnimatePopover.Content>
                  </AnimatePopover.Portal>
                </AnimatePopover.Root>
                <span aria-hidden="true" className="h-4 w-px bg-[#d6d6d6]" />
                <AnimatePopover.Root
                  onOpenChange={(open) => setActivePopover(open ? "template" : null)}
                  open={activePopover === "template"}
                >
                  <AnimatePopover.Trigger asChild>
                    <button
                      aria-expanded={activePopover === "template"}
                      className="h-7 cursor-pointer rounded-full px-2.5 text-[13px] text-[#4a4a4a] transition-colors duration-100 hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      type="button"
                    >
                      {fields.template}
                    </button>
                  </AnimatePopover.Trigger>
                  <AnimatePopover.Portal>
                    <AnimatePopover.Content
                      align="start"
                      className="z-30 rounded-xl border border-line bg-white p-3 text-sm text-ink shadow-lg"
                      side="bottom"
                      sideOffset={4}
                    >
                      Templat ini hanya pratinjau lokal.
                    </AnimatePopover.Content>
                  </AnimatePopover.Portal>
                </AnimatePopover.Root>
              </div>
            </div>
          </section>

          <section aria-label="Deskripsi koleksi">
            <label className="sr-only" htmlFor="collection-description">Deskripsi koleksi</label>
            <MenuDescriptionEditor
              htmlLabel="HTML deskripsi koleksi"
              id="collection-description"
              onChange={(description) => update("description", description)}
              placeholder="Tambahkan deskripsi koleksi"
              value={fields.description}
            />
          </section>

          <section aria-label="Item koleksi" className="min-w-0">
            <h2 className="mb-3 text-sm font-medium text-ink">
              Item koleksi <span className="ml-1 text-muted">{filteredMenus.length}</span>
            </h2>
            <div className="overflow-hidden rounded-[20px] border border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
              <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-5">
                <div aria-label="Mode tampilan menu" className="flex items-center rounded-full bg-[#f2f2f2] p-0.5" role="group">
                  <button
                    aria-label="Tampilan kisi"
                    aria-pressed={itemView === "grid"}
                    className={`grid h-7 w-[44px] pointer-coarse:h-10 pointer-coarse:w-[52px] place-items-center rounded-full text-sm ${itemView === "grid" ? "bg-white shadow-sm" : "text-muted"}`}
                    onClick={() => setItemView("grid")}
                    type="button"
                  >
                    <HugeiconsIcon aria-hidden="true" icon={GridViewIcon} size={18} strokeWidth={1.5} />
                  </button>
                  <button
                    aria-label="Tampilan daftar"
                    aria-pressed={itemView === "list"}
                    className={`grid h-7 w-[44px] pointer-coarse:h-10 pointer-coarse:w-[52px] place-items-center rounded-full text-sm ${itemView === "list" ? "bg-white shadow-sm" : "text-muted"}`}
                    onClick={() => setItemView("list")}
                    type="button"
                  >
                    <HugeiconsIcon aria-hidden="true" icon={ListViewIcon} size={18} strokeWidth={1.5} />
                  </button>
                </div>
                <AnimatePopover.Root
                  onOpenChange={(open) => setActivePopover(open ? "item-filter" : null)}
                  open={activePopover === "item-filter"}
                >
                  <AnimatePopover.Trigger asChild>
                    <button
                      aria-label="Filter menu"
                      aria-expanded={activePopover === "item-filter"}
                      className={`grid size-8 pointer-coarse:size-10 cursor-pointer place-items-center rounded-full bg-[#f2f2f2] text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                      type="button"
                    >
                      <HugeiconsIcon aria-hidden="true" icon={FilterHorizontalIcon} size={18} strokeWidth={1.5} />
                    </button>
                  </AnimatePopover.Trigger>
                  <AnimatePopover.Portal>
                    <AnimatePopover.Content
                      align="start"
                      className="z-30 grid min-w-44 gap-1 rounded-xl border border-line bg-white p-2.5 shadow-lg"
                      side="bottom"
                      sideOffset={4}
                    >
                      <p className="px-1 py-1 text-xs font-medium text-muted">Status</p>
                      {collectionStatusFilters.map((status) => (
                        <label className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2.5 text-sm transition-colors duration-100 hover:bg-[#f5f5f5]" key={status}>
                          <input
                            checked={statusFilters.includes(status)}
                            onChange={(event) => {
                              setShowStatusFilter(true);
                              setStatusFilters((current) =>
                                event.target.checked
                                  ? [...current, status]
                                  : current.filter((item) => item !== status),
                              );
                            }}
                            type="checkbox"
                          />
                          {status}
                        </label>
                      ))}
                    </AnimatePopover.Content>
                  </AnimatePopover.Portal>
                </AnimatePopover.Root>
                <AnimatePopover.Root
                  onOpenChange={(open) => setActivePopover(open ? "item-columns" : null)}
                  open={activePopover === "item-columns"}
                >
                  <AnimatePopover.Trigger asChild>
                    <button
                      aria-expanded={activePopover === "item-columns"}
                      className={`flex h-8 pointer-coarse:h-10 cursor-pointer items-center gap-1 rounded-full bg-[#f2f2f2] px-2.5 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                      type="button"
                    >
                      <HugeiconsIcon aria-hidden="true" icon={SidebarLeftIcon} size={16} strokeWidth={1.5} />
                      {itemColumns}
                      <HugeiconsIcon aria-hidden="true" icon={UnfoldMoreIcon} size={14} strokeWidth={1.5} />
                    </button>
                  </AnimatePopover.Trigger>
                  <AnimatePopover.Portal>
                    <AnimatePopover.Content
                      align="start"
                      className="z-30 grid min-w-24 gap-1 rounded-xl border border-line bg-white p-1.5 shadow-lg"
                      side="bottom"
                      sideOffset={4}
                    >
                      {([2, 3, 4] as const).map((count) => (
                        <button
                          aria-pressed={itemColumns === count}
                          className={`rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-accent ${popupItemMotion}`}
                          key={count}
                          onClick={() => {
                            setItemColumns(count);
                            setActivePopover(null);
                          }}
                          type="button"
                        >
                          {count} kolom
                        </button>
                      ))}
                    </AnimatePopover.Content>
                  </AnimatePopover.Portal>
                </AnimatePopover.Root>
                <AnimatePopover.Root
                  onOpenChange={(open) => setActivePopover(open ? "item-sort" : null)}
                  open={activePopover === "item-sort"}
                >
                  <AnimatePopover.Trigger asChild>
                    <button
                      aria-expanded={activePopover === "item-sort"}
                      className={`ml-auto flex h-8 pointer-coarse:h-10 cursor-pointer items-center gap-1.5 rounded-full bg-[#f2f2f2] px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                      type="button"
                    >
                      <HugeiconsIcon aria-hidden="true" icon={ArrowUpDownIcon} size={16} strokeWidth={1.5} />
                      {itemSort === "relevance" ? "Paling relevan" : "Nama"}
                      <HugeiconsIcon aria-hidden="true" icon={UnfoldMoreIcon} size={14} strokeWidth={1.5} />
                    </button>
                  </AnimatePopover.Trigger>
                  <AnimatePopover.Portal>
                    <AnimatePopover.Content
                      align="end"
                      className="z-30 grid min-w-36 gap-1 rounded-xl border border-line bg-white p-1.5 shadow-lg"
                      side="bottom"
                      sideOffset={4}
                    >
                      <button className={`rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f2f2f2] ${popupItemMotion}`} onClick={() => { setItemSort("relevance"); setActivePopover(null); }} type="button">Paling relevan</button>
                      <button className={`rounded-lg px-3 py-2 text-left text-sm hover:bg-[#f2f2f2] ${popupItemMotion}`} onClick={() => { setItemSort("name"); setActivePopover(null); }} type="button">Nama</button>
                    </AnimatePopover.Content>
                  </AnimatePopover.Portal>
                </AnimatePopover.Root>
              </div>

              {showStatusFilter ? (
                <div className="flex flex-wrap items-center gap-2 px-5 pt-1 text-sm">
                  <span className="inline-flex min-h-8 items-center gap-2 rounded-full border border-line px-3 text-sm text-ink">
                    Status: {statusFilters.length === collectionStatusFilters.length
                      ? "Aktif, Draf, Tidak dicantumkan, dan Ditangguhkan"
                      : statusFilters.length
                        ? statusFilters.join(", ")
                        : "Tidak ada"}
                    <button
                      aria-label="Hapus filter status"
                      className="grid size-5 place-items-center rounded-full hover:bg-[#f2f2f2]"
                      onClick={() => {
                        setShowStatusFilter(false);
                        setStatusFilters(collectionStatusFilters);
                        setActivePopover(null);
                      }}
                      type="button"
                    >
                      <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={13} strokeWidth={1.5} />
                    </button>
                  </span>
                  <button
                    className="min-h-8 px-1 text-xs text-ink hover:underline"
                    onClick={() => {
                      setShowStatusFilter(false);
                      setStatusFilters(collectionStatusFilters);
                      setActivePopover(null);
                    }}
                    type="button"
                  >
                    Hapus semua
                  </button>
                </div>
              ) : null}

              {fields.conditions.length ? (
                <div className="grid gap-2 border-b border-line px-3 py-3">
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <span>Cocok dengan</span>
                    <DashboardSelect
                      alignItemWithTrigger={false}
                      appearance="menu-metadata"
                      className="w-fit"
                      height={28}
                      id="collection-condition-match"
                      label="Pencocokan kondisi"
                      onChange={(value) => update("match", value as CollectionFields["match"])}
                      options={[
                        { value: "all", label: "semua kondisi" },
                        { value: "any", label: "salah satu kondisi" },
                      ]}
                      value={fields.match}
                    />
                  </div>
                  {fields.conditions.map((condition) => (
                    <div className="grid gap-2 sm:grid-cols-[1.1fr_1fr_1.5fr_32px]" key={condition.id}>
                      <DashboardSelect
                        alignItemWithTrigger={false}
                        className="w-full"
                        height={32}
                        id={`condition-field-${condition.id}`}
                        label="Jenis kondisi"
                        onChange={(value) =>
                          updateCondition(condition.id, {
                            field: value as MenuCollectionCondition["field"],
                            operator: value === "name" ? "contains" : "equals",
                          })
                        }
                        options={Object.entries(fieldLabels).map(([value, label]) => ({ value, label }))}
                        value={condition.field}
                      />
                      <DashboardSelect
                        alignItemWithTrigger={false}
                        className="w-full"
                        height={32}
                        id={`condition-operator-${condition.id}`}
                        label="Operator kondisi"
                        onChange={(value) =>
                          updateCondition(condition.id, {
                            operator: value as MenuCollectionCondition["operator"],
                          })
                        }
                        options={[
                          { value: "contains", label: "mengandung" },
                          { value: "equals", label: "sama dengan" },
                        ]}
                        value={condition.operator}
                      />
                      <label className="sr-only" htmlFor={`condition-value-${condition.id}`}>Nilai kondisi</label>
                      <input
                        className="h-8 min-w-0 rounded-[10px] border border-line px-2.5 text-sm max-md:text-base"
                        id={`condition-value-${condition.id}`}
                        maxLength={120}
                        onChange={(event) => updateCondition(condition.id, { value: event.target.value })}
                        placeholder="Nilai"
                        value={condition.value}
                      />
                      <button
                        aria-label={`Hapus kondisi ${fieldLabels[condition.field]}`}
                        className="grid size-8 place-items-center rounded-full text-muted hover:bg-[#f2f2f2] hover:text-ink"
                        onClick={() =>
                          update("conditions", fields.conditions.filter((item) => item.id !== condition.id))
                        }
                        type="button"
                      >
                        <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={15} strokeWidth={1.5} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="min-h-[325px] p-7">
                {displayedMenus.length ? (
                  <div
                    className={itemView === "grid" ? "grid gap-x-4 gap-y-5" : "grid gap-2"}
                    style={itemView === "grid" ? { gridTemplateColumns: `repeat(${itemColumns}, minmax(0, 1fr))` } : undefined}
                  >
                    {displayedMenus.map((menu) => (
                      <article className={itemView === "list" ? "flex items-center gap-3 py-2" : "min-w-0"} key={menu.id}>
                        <div className={itemView === "list" ? "grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-white" : "grid aspect-square max-w-[220px] place-items-center overflow-hidden rounded-xl border border-line bg-white"}>
                          {menu.imageDataUrl ? (
                            <Image alt="" className="size-full object-cover" height={220} src={menu.imageDataUrl} unoptimized width={220} />
                          ) : (
                            <HugeiconsIcon aria-hidden="true" icon={Image01Icon} size={18} strokeWidth={1.5} />
                          )}
                        </div>
                        <div className={`flex min-w-0 items-start gap-2 ${itemView === "list" ? "flex-1" : "mt-2 max-w-[220px]"}`}>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm text-ink" title={menu.name}>{menu.name}</p>
                            {itemView === "list" ? <p className="text-xs text-muted">{menu.status}</p> : null}
                          </div>
                          {selectedMenuIds.includes(menu.id) ? (
                            <button
                              aria-label={`Hapus ${menu.name} dari koleksi`}
                              className="grid size-7 shrink-0 place-items-center rounded-full text-muted hover:bg-[#f2f2f2] hover:text-ink"
                              onClick={() => setSelectedMenuIds((current) => current.filter((id) => id !== menu.id))}
                              type="button"
                            >
                              <HugeiconsIcon aria-hidden="true" icon={Delete01Icon} size={14} strokeWidth={1.5} />
                            </button>
                          ) : null}
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="grid min-h-[228px] place-items-center px-4 text-center">
                    <div>
                      <p className="text-sm font-medium text-ink">Belum ada menu dalam koleksi</p>
                      <p className="mt-1 text-xs text-muted">Tambahkan menu secara manual atau buat kondisi.</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex min-h-16 items-center justify-end gap-2 border-t border-line px-6 text-sm text-muted">
                <div className="flex items-center gap-2">
                  <DashboardSelect
                    alignItemWithTrigger={false}
                    className="w-[68px]"
                    height={32}
                    id="collection-items-per-page"
                    label="Jumlah item per halaman"
                    onChange={(value) => setItemsPerPage(Number(value))}
                    options={[10, 25, 60, 100].map(String)}
                    value={String(itemsPerPage)}
                  />
                  per halaman
                </div>
              </div>
            </div>
          </section>

          <section aria-labelledby="collection-seo-title">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-ink" id="collection-seo-title">Cantuman mesin pencari</h2>
              <button
                className="rounded-full px-3 py-1.5 text-xs font-medium text-ink hover:bg-[#f2f2f2]"
                onClick={() => setSeoEditing((current) => !current)}
                type="button"
              >
                {seoEditing ? "Selesai" : "Edit"}
              </button>
            </div>
            {seoEditing ? (
              <div className="mt-2 grid gap-3 rounded-[18px] border border-line bg-white p-4">
                <label className="grid gap-1 text-xs text-muted" htmlFor="collection-seo-title-input">
                  Judul halaman
                  <input
                    className="h-8 rounded-[10px] border border-line px-2.5 text-sm text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                    id="collection-seo-title-input"
                    maxLength={160}
                    onChange={(event) => update("seoTitle", event.target.value)}
                    value={fields.seoTitle}
                  />
                </label>
                <label className="grid gap-1 text-xs text-muted" htmlFor="collection-seo-description">
                  Deskripsi meta
                  <textarea
                    className="min-h-20 rounded-[10px] border border-line p-2.5 text-sm text-ink max-md:text-base"
                    id="collection-seo-description"
                    maxLength={320}
                    onChange={(event) => update("seoDescription", event.target.value)}
                    value={fields.seoDescription}
                  />
                </label>
                <label className="grid gap-1 text-xs text-muted" htmlFor="collection-seo-handle">
                  Handle URL
                  <input
                    className="h-8 rounded-[10px] border border-line px-2.5 text-sm text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                    id="collection-seo-handle"
                    maxLength={120}
                    onChange={(event) => update("seoHandle", slugify(event.target.value))}
                    value={fields.seoHandle || slugify(fields.title)}
                  />
                </label>
              </div>
            ) : (
              <div className="mt-2 flex min-h-28 items-start gap-3 rounded-[18px] border border-line bg-[#fafafa] p-3">
                <div className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-white">
                  {fields.imageDataUrl ? (
                    <Image alt="" className="size-full object-cover" height={56} src={fields.imageDataUrl} unoptimized width={56} />
                  ) : (
                    <HugeiconsIcon aria-hidden="true" icon={Image01Icon} size={18} strokeWidth={1.5} />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs text-[#2c6ecb]">
                    sajiola.local/koleksi/{fields.seoHandle || slugify(fields.title)}
                  </p>
                  <p className="mt-1 truncate text-sm font-medium text-ink">{fields.seoTitle || fields.title || "Judul koleksi"}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-muted">
                    {fields.seoDescription || "Deskripsi koleksi akan ditampilkan di sini."}
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>

        <aside aria-label="Sumber koleksi" className="grid min-w-0 grid-cols-1 content-start gap-3">
          <div className="flex items-center justify-between gap-2">
            <AnimatePopover.Root
              onOpenChange={(open) => setActivePopover(open ? "source" : null)}
              open={activePopover === "source"}
            >
              <AnimatePopover.Trigger asChild>
                <button
                  aria-expanded={activePopover === "source"}
                  className={`flex h-8 cursor-pointer items-center gap-2 rounded-full bg-[#f2f2f2] px-3 text-sm text-ink hover:bg-[#ebebeb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" icon={HierarchyIcon} size={16} strokeWidth={1.5} />
                  Produk
                  <HugeiconsIcon aria-hidden="true" icon={UnfoldMoreIcon} size={14} strokeWidth={1.5} />
                </button>
              </AnimatePopover.Trigger>
              <AnimatePopover.Portal>
                <AnimatePopover.Content
                  align="start"
                  className="z-30 min-w-48 rounded-xl border border-line bg-white p-3 text-sm text-ink shadow-lg"
                  side="bottom"
                  sideOffset={4}
                >
                  Sumber koleksi: menu Sajiola
                </AnimatePopover.Content>
              </AnimatePopover.Portal>
            </AnimatePopover.Root>
            <AnimatePopover.Root
              onOpenChange={(open) => setActivePopover(open ? "source-actions" : null)}
              open={activePopover === "source-actions"}
            >
              <AnimatePopover.Trigger asChild>
                <button
                  aria-label="Tindakan sumber"
                  aria-expanded={activePopover === "source-actions"}
                  className={`grid size-8 cursor-pointer place-items-center rounded-full text-muted hover:bg-[#f2f2f2] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" icon={MoreHorizontalIcon} size={16} strokeWidth={1.5} />
                </button>
              </AnimatePopover.Trigger>
              <AnimatePopover.Portal>
                <AnimatePopover.Content
                  align="end"
                  className="z-30 grid min-w-44 gap-1 rounded-xl border border-line bg-white p-2 shadow-lg"
                  side="bottom"
                  sideOffset={4}
                >
                  <button
                    className={`rounded-lg px-2.5 py-2 text-left text-sm hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-accent ${popupItemMotion}`}
                    onClick={() => {
                      setActivePopover(null);
                      toast.message("Tindakan sumber hanya pratinjau lokal.");
                    }}
                    type="button"
                  >
                    Tindakan sumber
                  </button>
                </AnimatePopover.Content>
              </AnimatePopover.Portal>
            </AnimatePopover.Root>
          </div>
          <div className="flex min-h-10 items-center gap-2 rounded-full border border-line p-1">
            <button
              className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-full border border-dashed border-[#d8d8d8] px-3 text-left text-sm text-ink hover:bg-[#f7f7f7]"
              onClick={addCondition}
              type="button"
            >
              <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={15} strokeWidth={1.5} />
              Tambah kondisi
            </button>
            <span aria-label={`${includedMenus.length} menu dalam koleksi`} className="grid size-7 shrink-0 place-items-center rounded-full bg-[#f2f2f2] text-xs text-ink" role="status">
              {includedMenus.length}
            </span>
          </div>
          <button
              aria-label="Tambah menu"
              className="grid h-10 w-full place-items-center rounded-full border border-dashed border-[#d8d8d8] text-muted hover:bg-[#fafafa] hover:text-ink"
              onClick={() => setMenuPickerOpen(true)}
              type="button"
            >
              <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={18} strokeWidth={1.5} />
            </button>
        </aside>
      </form>

      <Dialog
        buka={menuPickerOpen}
        footer={
          <button
            className="h-8 rounded-full bg-black px-3 text-sm font-medium text-white hover:bg-[#303030]"
            onClick={() => setMenuPickerOpen(false)}
            type="button"
          >
            Selesai
          </button>
        }
        judul="Tambah menu"
        onTutup={() => setMenuPickerOpen(false)}
      >
        <div className="flex h-9 items-center gap-2 rounded-full border border-line px-3">
          <HugeiconsIcon aria-hidden="true" className="text-muted" icon={Search01Icon} size={16} strokeWidth={1.5} />
          <input
            aria-label="Cari menu"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none max-md:text-base"
            onChange={(event) => setMenuSearch(event.target.value)}
            placeholder="Cari menu"
            type="search"
            value={menuSearch}
          />
        </div>
        <div className="mt-3 max-h-[min(55vh,420px)] overflow-y-auto">
          {visibleMenus.length ? (
            visibleMenus.map((menu) => {
              const checked = selectedMenuIds.includes(menu.id);
              return (
                <label
                  className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg px-2 hover:bg-[#f5f5f5]"
                  key={menu.id}
                >
                  <input
                    checked={checked}
                    onChange={() =>
                      setSelectedMenuIds((current) =>
                        checked ? current.filter((id) => id !== menu.id) : [...current, menu.id],
                      )
                    }
                    type="checkbox"
                  />
                  <span className="min-w-0 flex-1 truncate text-sm text-ink">{menu.name}</span>
                  <span className="text-xs text-muted">{menu.status}</span>
                  {checked ? <HugeiconsIcon aria-hidden="true" icon={CheckIcon} size={15} strokeWidth={1.5} /> : null}
                </label>
              );
            })
          ) : (
            <p className="px-2 py-8 text-center text-sm text-muted">
              {menus.length ? "Tidak ada menu yang cocok." : "Belum ada menu di katalog."}
            </p>
          )}
        </div>
      </Dialog>
    </div>
  );
}
