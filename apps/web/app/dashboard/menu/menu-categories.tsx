"use client";

import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  ArrowUpDownIcon,
  Cancel01Icon,
  CheckIcon,
  ChevronDownIcon,
  Delete01Icon,
  Layout3ColumnIcon,
  MoreHorizontalIcon,
  RefreshCwIcon,
  Search01Icon,
  TagsIcon,
  UnfoldMoreIcon,
  ViewIcon,
  ViewOffIcon,
  RiceBowl01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { useEffect, useMemo, useRef, useState, type FormEvent, type RefObject } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Dialog as AnimateDialog } from "@animate-ui/react/primitives/base-ui/dialog";
import { Popover as RadixPopover } from "@animate-ui/react/primitives/radix-ui";
import { Dialog as CategoryBulkDialog } from "@/components/animate-ui/dialog";
import {
  PageTransition,
  PageTransitionShared,
} from "@/components/animate-ui/components/page-transition";
import {
  Button as AriaButton,
  Dialog as PopoverDialog,
  DialogTrigger,
  Popover as AnimatePopover,
} from "@animate-ui/react/primitives/react-aria";
import { Combobox } from "@animate-ui/react/primitives/base-ui/combobox";
import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { DaftarKosong } from "../components/daftar-kosong";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { DashboardSelect } from "../components/dashboard-select";
import { MenuNavigation } from "./menu-navigation";
import { useMenuCatalog } from "./menu-catalog";

type CategorySortKey = "name" | "count";
type CategorySort = { key: CategorySortKey; direction: "asc" | "desc" };
type CategoryFilter = "Semua" | "Digunakan" | "Belum digunakan";
type CategoryViewSettings = {
  query: string;
  filter: CategoryFilter;
  sort: CategorySort;
  menuCountVisible: boolean;
};
type SavedCategoryView = CategoryViewSettings & { id: string; name: string };
type CategoryDialogMode = "saved-view" | null;
type CategoryBulkDialogMode = "edit" | "delete" | null;

const allCategoriesViewId = "__semua__";
const categoryViewsStorageKey = "sajiola-menu-category-views-v1";
const categoryFilters: CategoryFilter[] = ["Semua", "Digunakan", "Belum digunakan"];
const buttonMotion =
  "motion-safe:transition-[background-color,border-color,box-shadow,color,scale] motion-safe:duration-150 motion-safe:ease-out motion-safe:hover:scale-[1.015] motion-safe:active:scale-[0.98] disabled:scale-100";
const popupItemMotion =
  "motion-safe:transition-[background-color,color,scale] motion-safe:duration-150 motion-safe:ease-out motion-safe:active:scale-[0.98]";
const defaultCategoryView: CategoryViewSettings = {
  query: "",
  filter: "Semua",
  sort: { key: "name", direction: "asc" },
  menuCountVisible: true,
};
const categorySortOptions = [
  { value: "name", label: "Kategori" },
  { value: "count", label: "Jumlah menu" },
];

function isSavedCategoryView(value: unknown): value is SavedCategoryView {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  if (
    typeof record.id !== "string" ||
    !record.id ||
    typeof record.name !== "string" ||
    !record.name.trim() ||
    record.name.length > 80 ||
    typeof record.query !== "string" ||
    !categoryFilters.includes(record.filter as CategoryFilter) ||
    typeof record.menuCountVisible !== "boolean" ||
    typeof record.sort !== "object" ||
    record.sort === null ||
    Array.isArray(record.sort)
  ) {
    return false;
  }
  const sort = record.sort as Record<string, unknown>;
  return (
    record.id !== allCategoriesViewId &&
    (sort.key === "name" || sort.key === "count") &&
    (sort.direction === "asc" || sort.direction === "desc")
  );
}

type CategoryComboboxOption = { value: string; label: string };

function CategoryCombobox({
  id,
  label,
  options,
  value,
  onChange,
  portalContainer,
  indicator = "down",
  className = "",
}: {
  id: string;
  label: string;
  options: CategoryComboboxOption[];
  value: string;
  onChange: (value: string) => void;
  portalContainer: RefObject<HTMLDivElement | null>;
  indicator?: "down" | "sort";
  className?: string;
}) {
  const labelByValue = new Map(options.map((option) => [option.value, option.label]));
  const selectedLabel = labelByValue.get(value) ?? value;

  return (
    <Combobox.Root
      filter={null}
      itemToStringLabel={(optionValue) => labelByValue.get(optionValue) ?? optionValue}
      items={options.map((option) => option.value)}
      onValueChange={(nextValue) => {
        if (typeof nextValue !== "string") return;
        onChange(nextValue);
      }}
      value={value}
    >
      <Combobox.Label className="sr-only">{label}</Combobox.Label>
      <Combobox.Trigger
        aria-label={label}
        className={`flex h-7 min-w-0 cursor-pointer items-center gap-1 rounded-md px-2 text-sm text-ink hover:bg-[#f2f2f2] aria-expanded:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
        id={id}
      >
        <span className="truncate">{selectedLabel}</span>
        <HugeiconsIcon
          aria-hidden="true"
          className="shrink-0"
          color="currentColor"
          icon={indicator === "sort" ? UnfoldMoreIcon : ChevronDownIcon}
          size={14}
          strokeWidth={1.5}
        />
      </Combobox.Trigger>
      <Combobox.Portal container={portalContainer}>
        <Combobox.Positioner
          align="end"
          className="isolate z-[100001]"
          collisionAvoidance={{ side: "flip", align: "shift" }}
          side="bottom"
          sideOffset={4}
        >
          <Combobox.Popup
            className="max-h-(--available-height) w-[min(240px,calc(100vw-2rem))] overflow-x-hidden overflow-y-auto rounded-xl border border-line bg-white text-sm text-ink shadow-lg"
            initialFocus={true}
          >
            <Combobox.List className="max-h-56 overflow-x-hidden overflow-y-auto p-2">
              {(optionValue: string, index: number) => (
                <Combobox.Item
                  className="flex min-h-8 w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-1.5 text-left text-sm text-ink outline-none data-[highlighted]:bg-[#f2f2f2] [&:not([data-highlighted])>[data-slot=item-highlight]]:invisible"
                  index={index}
                  key={optionValue}
                  value={optionValue}
                >
                  <span className="truncate">{labelByValue.get(optionValue) ?? optionValue}</span>
                  {optionValue === value ? (
                    <HugeiconsIcon
                      aria-hidden="true"
                      className="size-4 shrink-0"
                      color="currentColor"
                      icon={CheckIcon}
                      size={16}
                      strokeWidth={1.5}
                    />
                  ) : null}
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}

function CategorySortCombobox({
  sort,
  onChange,
  portalContainer,
}: {
  sort: CategorySort;
  onChange: (sort: CategorySort) => void;
  portalContainer: RefObject<HTMLDivElement | null>;
}) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const sortDirectionOptions =
    sort.key === "name"
      ? [
          { value: "asc", label: "A–Z" },
          { value: "desc", label: "Z–A" },
        ]
      : [
          { value: "desc", label: "Paling banyak" },
          { value: "asc", label: "Paling sedikit" },
        ];
  const labelByValue = new Map(
    categorySortOptions.map((option) => [option.value, option.label]),
  );

  return (
    <Combobox.Root
      filter={(optionValue, query) =>
        (labelByValue.get(optionValue) ?? optionValue)
          .toLocaleLowerCase("id-ID")
          .includes(query.trim().toLocaleLowerCase("id-ID"))
      }
      inputValue={inputValue}
      itemToStringLabel={(optionValue) => labelByValue.get(optionValue) ?? optionValue}
      items={categorySortOptions.map((option) => option.value)}
      onInputValueChange={setInputValue}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) setInputValue("");
      }}
      onValueChange={(nextValue) => {
        if (typeof nextValue !== "string") return;
        onChange({
          key: nextValue as CategorySortKey,
          direction: nextValue === "name" ? "asc" : "desc",
        });
        setInputValue("");
        setOpen(false);
      }}
      open={open}
      value={sort.key}
    >
      <Combobox.Label className="sr-only">Urutkan berdasarkan</Combobox.Label>
      <Combobox.Trigger
        aria-label={`Urutkan berdasarkan ${labelByValue.get(sort.key) ?? sort.key}`}
        className="flex h-7 min-w-32 cursor-pointer items-center justify-between gap-1 rounded-md px-2 text-sm text-ink hover:bg-[#f2f2f2] aria-expanded:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        id="category-sort-key"
      >
        <span className="truncate">{labelByValue.get(sort.key) ?? sort.key}</span>
        <HugeiconsIcon aria-hidden="true" color="currentColor" icon={UnfoldMoreIcon} size={14} strokeWidth={1.5} />
      </Combobox.Trigger>
      <Combobox.Portal container={portalContainer}>
        <Combobox.Positioner
          align="end"
          className="isolate z-[100001]"
          collisionAvoidance={{ side: "flip", align: "shift" }}
          side="bottom"
          sideOffset={4}
        >
          <Combobox.Popup
            className="max-h-(--available-height) w-[min(240px,calc(100vw-2rem))] overflow-x-hidden overflow-y-auto rounded-xl border border-line bg-white text-sm text-ink shadow-lg"
            initialFocus={true}
          >
            <div className="flex h-8 items-center gap-2 border-b border-line px-3">
              <HugeiconsIcon aria-hidden="true" className="size-4 shrink-0 text-muted" color="currentColor" icon={Search01Icon} size={16} strokeWidth={1.5} />
              <Combobox.Input
                aria-label="Cari kolom pengurutan"
                className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                placeholder="Cari"
              />
            </div>
            <Combobox.Empty className="px-3 py-4 text-center text-sm text-muted empty:p-0">
              Tidak ada kolom yang cocok.
            </Combobox.Empty>
            <Combobox.List className="p-2">
              {(optionValue: string, index: number) => (
                <BaseCombobox.Item
                  className="flex min-h-8 w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-1.5 text-left text-sm text-ink outline-none focus-visible:bg-[#f2f2f2] data-[highlighted]:bg-[#f2f2f2] [&:not([data-highlighted])>[data-slot=item-highlight]]:invisible active:bg-[#e6e6e6]"
                  index={index}
                  key={optionValue}
                  value={optionValue}
                >
                  <span className="truncate">{labelByValue.get(optionValue) ?? optionValue}</span>
                  {optionValue === sort.key ? (
                    <HugeiconsIcon aria-hidden="true" className="size-4 shrink-0" color="currentColor" icon={CheckIcon} size={16} strokeWidth={1.5} />
                  ) : null}
                </BaseCombobox.Item>
              )}
            </Combobox.List>
            <div aria-label="Arah pengurutan" className="border-t border-line p-2" role="group">
              {sortDirectionOptions.map((option) => (
                <button
                  aria-pressed={sort.direction === option.value}
                  className="flex min-h-8 w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-1.5 text-left text-sm text-ink outline-none transition-colors duration-100 hover:bg-[#f2f2f2] focus-visible:bg-[#f2f2f2] active:bg-[#e6e6e6] motion-reduce:transition-none"
                  key={option.value}
                  onClick={() => {
                    onChange({
                      ...sort,
                      direction: option.value as CategorySort["direction"],
                    });
                    setOpen(false);
                  }}
                  type="button"
                >
                  {option.label}
                  {sort.direction === option.value ? (
                    <HugeiconsIcon aria-hidden="true" className="size-4 shrink-0" color="currentColor" icon={CheckIcon} size={16} strokeWidth={1.5} />
                  ) : null}
                </button>
              ))}
            </div>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}

export function MenuCategories() {
  const {
    addCategory,
    categories,
    clearNotice,
    menus,
    notice,
    ready,
    storageWarning,
  } = useMenuCatalog();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [categoryInputOpen, setCategoryInputOpen] = useState(false);
  const [categoryToastPending, setCategoryToastPending] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<CategoryFilter>("Semua");
  const [sort, setSort] = useState<CategorySort>({ key: "name", direction: "asc" });
  const [menuCountVisible, setMenuCountVisible] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showSelectedOnly, setShowSelectedOnly] = useState(false);
  const [dialogMode, setDialogMode] = useState<CategoryDialogMode>(null);
  const [bulkDialog, setBulkDialog] = useState<CategoryBulkDialogMode>(null);
  const [savedViews, setSavedViews] = useState<SavedCategoryView[]>([]);
  const [savedViewsWritable, setSavedViewsWritable] = useState(true);
  const [savedViewsWarning, setSavedViewsWarning] = useState("");
  const [activeViewId, setActiveViewId] = useState(allCategoriesViewId);
  const [saveActionsOpen, setSaveActionsOpen] = useState(false);
  const [selectionCountOpen, setSelectionCountOpen] = useState(false);
  const [bulkActionsOpen, setBulkActionsOpen] = useState(false);
  const [saveViewName, setSaveViewName] = useState("");
  const [saveViewError, setSaveViewError] = useState("");
  const [pendingViewSettings, setPendingViewSettings] =
    useState<CategoryViewSettings | null>(null);
  const [viewNotice, setViewNotice] = useState("");
  const shouldReduceMotion = useReducedMotion();
  const searchRef = useRef<HTMLInputElement>(null);
  const selectAllRef = useRef<HTMLInputElement>(null);
  const categoryOptionsPortalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(categoryViewsStorageKey);
      if (!raw) return;
      const value: unknown = JSON.parse(raw);
      if (!Array.isArray(value)) throw new Error("Saved views format is invalid.");
      setSavedViews(value.filter(isSavedCategoryView));
    } catch {
      setSavedViewsWritable(false);
      setSavedViewsWarning(
        "Tampilan tersimpan tidak dapat dibaca. Perubahan baru hanya berlaku selama halaman terbuka.",
      );
    }
  }, []);

  useEffect(() => {
    if (!categoryToastPending) return;
    setCategoryToastPending(false);
    if (storageWarning) {
      toast.warning(storageWarning, { position: "top-center" });
      return;
    }
    toast.success("Perubahan disimpan", {
      position: "top-center",
      duration: 2800,
      icon: (
        <span className="grid size-5 place-items-center rounded-full bg-[#4cc93d]">
          <HugeiconsIcon
            aria-hidden="true"
            color="#101010"
            icon={CheckIcon}
            size={12}
            strokeWidth={1.5}
          />
        </span>
      ),
      style: {
        backgroundColor: "#101010",
        border: "0",
        borderRadius: "9999px",
        boxShadow: "0 12px 28px rgba(0,0,0,0.24)",
        color: "#f5f5f5",
        padding: "12px 18px",
      },
    });
  }, [categoryToastPending, storageWarning]);

  const menusByCategory = useMemo(() => {
    const map = new Map<string, typeof menus>();
    for (const menu of menus) {
      map.set(menu.categoryId, [...(map.get(menu.categoryId) ?? []), menu]);
    }
    return map;
  }, [menus]);
  const menuCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const menu of menus) {
      if (!menu.categoryId) continue;
      counts.set(menu.categoryId, (counts.get(menu.categoryId) ?? 0) + 1);
    }
    return counts;
  }, [menus]);
  const sortedCategories = useMemo(
    () =>
      [...categories].sort((left, right) => {
        const comparison =
          sort.key === "name"
            ? left.name.localeCompare(right.name, "id-ID")
            : (menuCounts.get(left.id) ?? 0) - (menuCounts.get(right.id) ?? 0);
        if (comparison !== 0) {
          return sort.direction === "asc" ? comparison : -comparison;
        }
        return left.name.localeCompare(right.name, "id-ID");
      }),
    [categories, menuCounts, sort],
  );
  const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
  const visibleCategories = useMemo(
    () =>
      sortedCategories.filter((category) => {
        const count = menuCounts.get(category.id) ?? 0;
        return (
          category.name.toLocaleLowerCase("id-ID").includes(normalizedQuery) &&
          (filter === "Semua" ||
            (filter === "Digunakan" ? count > 0 : count === 0))
        );
      }),
    [filter, menuCounts, normalizedQuery, sortedCategories],
  );
  const selectedCategories = useMemo(
    () => sortedCategories.filter((category) => selectedIds.includes(category.id)),
    [selectedIds, sortedCategories],
  );
  const displayedCategories = showSelectedOnly ? selectedCategories : visibleCategories;
  const semuaTerpilih =
    displayedCategories.length > 0 &&
    displayedCategories.every((category) => selectedIds.includes(category.id));
  const sebagianTerpilih =
    displayedCategories.some((category) => selectedIds.includes(category.id)) &&
    !semuaTerpilih;
  const activeSavedView = savedViews.find((view) => view.id === activeViewId);
  const activeViewSettings = activeSavedView
    ? {
        query: activeSavedView.query,
        filter: activeSavedView.filter,
        sort: activeSavedView.sort,
        menuCountVisible: activeSavedView.menuCountVisible,
      }
    : defaultCategoryView;
  const currentViewSettings: CategoryViewSettings = {
    query,
    filter,
    sort,
    menuCountVisible,
  };
  const viewChanged =
    query !== activeViewSettings.query ||
    filter !== activeViewSettings.filter ||
    sort.key !== activeViewSettings.sort.key ||
    sort.direction !== activeViewSettings.sort.direction ||
    menuCountVisible !== activeViewSettings.menuCountVisible;
  const savedViewChoices = [
    { id: allCategoriesViewId, name: "Semua" },
    ...savedViews.map((view) => ({
      id: view.id,
      name: view.name,
    })),
  ];
  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = sebagianTerpilih;
    }
  }, [sebagianTerpilih]);

  useEffect(() => {
    if (!viewChanged) setSaveActionsOpen(false);
  }, [viewChanged]);

  function sortBy(key: CategorySortKey) {
    setSort((current) => ({
      key,
      direction:
        current.key === key
          ? current.direction === "asc"
            ? "desc"
            : "asc"
          : key === "name"
            ? "asc"
            : "desc",
    }));
  }

  function toggleSelection(id: string) {
    if (showSelectedOnly && selectedCategories.length === 1 && selectedIds.includes(id)) {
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
        ? current.filter((id) => !displayedCategories.some((category) => category.id === id))
        : [...new Set([...current, ...displayedCategories.map((category) => category.id)])],
    );
  }

  function clearSelection() {
    setSelectedIds([]);
    setShowSelectedOnly(false);
  }

  function notifyCategoryAction(action: string) {
    toast.warning(`${action} belum dihubungkan ke backend.`, {
      position: "top-center",
    });
    setBulkDialog(null);
  }

  function persistSavedViews(nextViews: SavedCategoryView[]) {
    setSavedViews(nextViews);
    if (!savedViewsWritable) return false;
    try {
      window.localStorage.setItem(categoryViewsStorageKey, JSON.stringify(nextViews));
      setSavedViewsWarning("");
      return true;
    } catch {
      setSavedViewsWritable(false);
      setSavedViewsWarning(
        "Tampilan hanya tersimpan selama sesi ini karena penyimpanan lokal tidak tersedia.",
      );
      return false;
    }
  }

  function applySavedView(viewId: string) {
    const view =
      viewId === allCategoriesViewId
        ? undefined
        : savedViews.find((savedView) => savedView.id === viewId);
    if (viewId !== allCategoriesViewId && !view) return;
    const settings = view
      ? {
          query: view.query,
          filter: view.filter,
          sort: view.sort,
          menuCountVisible: view.menuCountVisible,
        }
      : defaultCategoryView;
    setActiveViewId(viewId);
    setQuery(settings.query);
    setFilter(settings.filter);
    setSort({ ...settings.sort });
    setMenuCountVisible(settings.menuCountVisible);
    clearSelection();
    setViewNotice("");
    setSaveActionsOpen(false);
  }

  function resetCurrentView() {
    setQuery(activeViewSettings.query);
    setFilter(activeViewSettings.filter);
    setSort({ ...activeViewSettings.sort });
    setMenuCountVisible(activeViewSettings.menuCountVisible);
    setViewNotice("");
    setSaveActionsOpen(false);
  }

  function openSavedViewDialog(settings: CategoryViewSettings, initialName = "") {
    setPendingViewSettings({
      query: settings.query,
      filter: settings.filter,
      sort: { ...settings.sort },
      menuCountVisible: settings.menuCountVisible,
    });
    setSaveViewName(initialName);
    setSaveViewError("");
    setViewNotice("");
    setDialogMode("saved-view");
    setSaveActionsOpen(false);
  }

  function updateCurrentView() {
    if (!activeSavedView) return;
    const persisted = persistSavedViews(
      savedViews.map((view) =>
        view.id === activeSavedView.id
          ? { ...view, ...currentViewSettings, sort: { ...currentViewSettings.sort } }
          : view,
      ),
    );
    setViewNotice(
      persisted
        ? "Tampilan diperbarui."
        : "Tampilan diperbarui untuk sesi ini; penyimpanan lokal tidak tersedia.",
    );
    setSaveActionsOpen(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = name.trim();
    if (!normalized) {
      setError("Masukkan nama kategori.");
      return;
    }
    if (normalized.length > 80) {
      setError("Nama kategori maksimal 80 karakter.");
      return;
    }
    if (!addCategory(normalized)) {
      setError("Kategori dengan nama itu sudah ada.");
      return;
    }
    clearNotice();
    setCategoryToastPending(true);
    setName("");
    setError("");
    setCategoryInputOpen(false);
  }

  function submitSavedView(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = saveViewName.trim();
    if (!normalized) {
      setSaveViewError("Masukkan nama tampilan.");
      return;
    }
    if (normalized.length > 80) {
      setSaveViewError("Nama tampilan maksimal 80 karakter.");
      return;
    }
    if (
      normalized.toLocaleLowerCase("id-ID") === "semua" ||
      savedViews.some(
        (view) =>
          view.name.toLocaleLowerCase("id-ID") ===
          normalized.toLocaleLowerCase("id-ID"),
      )
    ) {
      setSaveViewError(
        normalized.toLocaleLowerCase("id-ID") === "semua"
          ? "Nama “Semua” dicadangkan untuk tampilan bawaan."
          : "Tampilan dengan nama itu sudah ada.",
      );
      return;
    }
    const settings = pendingViewSettings ?? currentViewSettings;
    const savedView: SavedCategoryView = {
      id: crypto.randomUUID(),
      name: normalized,
      query: settings.query,
      filter: settings.filter,
      sort: { ...settings.sort },
      menuCountVisible: settings.menuCountVisible,
    };
    const persisted = persistSavedViews([...savedViews, savedView]);
    setActiveViewId(savedView.id);
    setQuery(savedView.query);
    setFilter(savedView.filter);
    setSort({ ...savedView.sort });
    setMenuCountVisible(savedView.menuCountVisible);
    setViewNotice(
      persisted
        ? `Tampilan “${normalized}” disimpan.`
        : `Tampilan “${normalized}” disimpan untuk sesi ini.`,
    );
    closeDialog();
  }

  function closeDialog() {
    setDialogMode(null);
    setName("");
    setError("");
    setSaveViewName("");
    setSaveViewError("");
    setPendingViewSettings(null);
  }

  return (
    <AnimateDialog.Root
      onOpenChange={(open) => {
        if (!open) closeDialog();
      }}
      open={dialogMode === "saved-view"}
    >
      <div className="px-5 py-4 sm:px-6 sm:pb-5">
        <header className="flex min-h-7 flex-wrap items-center justify-between gap-4">
          <DashboardPageHeading
            icon={
              <HugeiconsIcon
                aria-hidden="true"
                color="currentColor"
                icon={TagsIcon}
                size={20}
                strokeWidth={1.5}
              />
            }
            title="Kategori"
          />
          <div className="flex flex-col items-end">
            <PageTransition
              className="flex flex-col items-end"
              effect="fade"
              pageKey={categoryInputOpen ? "category-input" : "category-trigger"}
            >
              <PageTransitionShared
                className="inline-flex w-fit rounded-full"
                name="category-add-control"
              >
            {categoryInputOpen ? (
              <form
                className="inline-flex h-[28px] min-h-[28px] max-h-[28px] max-w-full items-center gap-1.5 rounded-full border border-[#c9cdd0] bg-white py-0 pl-2.5 pr-px text-xs leading-none text-ink focus-within:border-[#767d76] focus-within:ring-2 focus-within:ring-accent/20"
                noValidate
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setCategoryInputOpen(false);
                    setName("");
                    setError("");
                  }
                }}
                onSubmit={submit}
              >
                <span className="shrink-0">Tambah kategori</span>
                <span aria-hidden="true" className="h-4 w-px shrink-0 bg-[#d6d6d6]" />
                <label className="sr-only" htmlFor="kategori-menu-name">Nama kategori</label>
                <input
                  aria-describedby={error ? "kategori-menu-error" : undefined}
                  aria-invalid={Boolean(error)}
                  autoComplete="off"
                  autoFocus
                  className="h-6 min-w-[6ch] border-0 bg-transparent p-0 text-xs text-ink outline-none focus:outline-none focus-visible:ring-0 max-md:text-base"
                  id="kategori-menu-name"
                  maxLength={80}
                  onChange={(event) => {
                    setName(event.target.value);
                    setError("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setCategoryInputOpen(false);
                      setName("");
                      setError("");
                    }
                  }}
                  value={name}
                  style={{
                    width: `${Math.max(7, name.length + 1)}ch`,
                    maxWidth: "min(32ch, 40vw)",
                  }}
                />
                <button
                  aria-label="Tambah kategori"
                  className={`grid size-6 shrink-0 cursor-pointer place-items-center rounded-full bg-black text-white transition-colors hover:bg-[#303030] active:bg-[#1a1a1a] disabled:cursor-not-allowed disabled:opacity-40 ${buttonMotion}`}
                  disabled={!ready || !name.trim()}
                  title="Tambah kategori"
                  type="submit"
                >
                  <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={15} strokeWidth={1.5} />
                </button>
              </form>
            ) : (
              <AriaButton
                aria-label="Tambah kategori"
                className={`inline-flex h-[28px] min-h-[28px] max-h-[28px] cursor-pointer items-center gap-1.5 rounded-full border border-black bg-black px-3 text-xs leading-none text-white transition-colors hover:border-[#303030] hover:bg-[#303030] active:border-[#1a1a1a] active:bg-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 ${buttonMotion}`}
                isDisabled={!ready}
                onPress={() => {
                  setName("");
                  setError("");
                  setCategoryInputOpen(true);
                }}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={14} strokeWidth={1.5} />
                Tambah kategori
              </AriaButton>
            )}
              </PageTransitionShared>
            </PageTransition>
            {error ? (
              <p className="mt-1 max-w-64 text-right text-xs text-[#a33535]" id="kategori-menu-error" role="alert">
                {error}
              </p>
            ) : null}
          </div>
        </header>
        <MenuNavigation aktif="kategori" />

        {storageWarning ? (
          <p
            className="mt-4 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]"
            role="alert"
          >
            {storageWarning}
          </p>
        ) : null}
        {notice ? (
          <p
            className="mt-4 rounded-lg border border-[#d8ded8] bg-[#f5f8f5] px-3 py-2 text-sm text-ink"
            role="status"
          >
            {notice}
          </p>
        ) : null}

        <section
          aria-busy={!ready}
          aria-label="Daftar kategori"
          className="mt-3"
        >
        {ready && categories.length > 0 ? (
          <dl className="mb-4 grid grid-cols-3 text-[13px]">
            {[
              { label: "Total kategori", value: categories.length, alert: false },
              {
                label: "Kategori kosong",
                value: categories.filter((category) => !menusByCategory.has(category.id)).length,
                alert: true,
              },
              {
                label: "Menu tanpa kategori",
                value: menus.filter((menu) => !categories.some((category) => category.id === menu.categoryId)).length,
                alert: true,
              },
            ].map((item) => (
              <div className="border-l border-line px-3 first:border-l-0 first:pl-0" key={item.label}>
                <dt className="text-muted">{item.label}</dt>
                <dd className={`mt-1 text-xl font-semibold tabular-nums ${item.alert && item.value > 0 ? "text-[#c0392b]" : "text-ink"}`}>
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
        <div className="relative z-20 flex h-9 items-center gap-2 rounded-full border border-line bg-white pl-2 pr-2">
          <DashboardSelect
            appearance="menu-metadata"
            className={`w-fit shrink-0 ${buttonMotion}`}
            height={28}
            id="category-view-picker"
            label="Pilih tampilan kategori"
            onChange={applySavedView}
            options={savedViewChoices.map((view) => ({
              value: view.id,
              label: view.name,
            }))}
            value={activeViewId}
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
              aria-label="Cari dan filter kategori"
              className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted max-md:text-base"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari dan filter"
              ref={searchRef}
              type="text"
              value={query}
            />
            {query ? (
              <button
                aria-label="Hapus pencarian kategori"
                className={`grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-[#f2f3f2] hover:text-ink focus-visible:outline-2 focus-visible:outline-accent ${buttonMotion}`}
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
          <AnimatePresence>
            {viewChanged ? (
              <motion.div
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 1, x: 0 }
                }
                className="flex shrink-0 items-center gap-2"
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: 12 }
                }
                initial={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: 12 }
                }
                key="category-view-actions"
                transition={{ duration: 0.18, ease: "easeOut" }}
              >
                <button
                  aria-label="Atur ulang tampilan"
                  className={`grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-muted hover:bg-[#f5f6f5] hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 ${buttonMotion}`}
                  onClick={resetCurrentView}
                  title="Atur ulang tampilan"
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" color="currentColor" icon={RefreshCwIcon} size={16} strokeWidth={1.5} />
                </button>
                <div
                  className="relative shrink-0"
                  onKeyDown={(event) => {
                    if (
                      !(event.ctrlKey || event.metaKey) ||
                      event.key.toLowerCase() !== "s"
                    ) {
                      return;
                    }
                    if (
                      event.target instanceof HTMLElement &&
                      event.target.closest("input, textarea, select, [contenteditable='true']")
                    ) {
                      return;
                    }
                    if (event.shiftKey) {
                      event.preventDefault();
                      openSavedViewDialog(currentViewSettings);
                    } else if (activeSavedView) {
                      event.preventDefault();
                      updateCurrentView();
                    }
                  }}
                >
                  <RadixPopover.Root open={saveActionsOpen} onOpenChange={setSaveActionsOpen}>
                    <RadixPopover.Trigger asChild>
                      <button
                        aria-controls="category-save-actions"
                        aria-expanded={saveActionsOpen}
                        className={`flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-transparent px-3 text-xs leading-4 font-medium text-ink hover:border-[#d4d4d4] hover:bg-[#f2f2f2] active:bg-[#e9e9e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                          saveActionsOpen ? "bg-[#f2f2f2]" : "bg-white"
                        } ${buttonMotion}`}
                        type="button"
                      >
                        Simpan
                        <HugeiconsIcon aria-hidden="true" color="currentColor" icon={UnfoldMoreIcon} size={14} strokeWidth={1.5} />
                      </button>
                    </RadixPopover.Trigger>
                    <RadixPopover.Portal>
                      <RadixPopover.Content
                        align="end"
                        className="z-30 grid w-[min(360px,calc(100vw-2rem))] gap-1 rounded-xl border border-line bg-white p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.12)]"
                        id="category-save-actions"
                        side="bottom"
                        sideOffset={4}
                      >
                        <button
                          aria-keyshortcuts={
                            activeSavedView
                              ? "Control+S Meta+S"
                              : undefined
                          }
                          className={`flex h-7 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-xs leading-4 text-ink outline-none hover:bg-[#f2f2f2] focus-visible:bg-[#f2f2f2] active:bg-[#e9e9e9] disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-white ${popupItemMotion}`}
                          disabled={!activeSavedView}
                          onClick={updateCurrentView}
                          type="button"
                        >
                          <HugeiconsIcon aria-hidden="true" className="shrink-0" color="currentColor" icon={RefreshCwIcon} size={14} strokeWidth={1.5} />
                          <span>Perbarui tampilan</span>
                          {activeSavedView ? (
                            <span aria-hidden="true" className="ml-auto flex shrink-0 items-center gap-1">
                              <kbd className="rounded bg-[#f0f0f0] px-1.5 py-0.5 text-[10px] font-medium text-muted">CTRL</kbd>
                              <kbd className="rounded bg-[#f0f0f0] px-1.5 py-0.5 text-[10px] font-medium text-muted">S</kbd>
                            </span>
                          ) : null}
                        </button>
                        <button
                          aria-keyshortcuts="Control+Shift+S Meta+Shift+S"
                          className={`flex h-7 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-xs leading-4 text-ink outline-none hover:bg-[#f2f2f2] focus-visible:bg-[#f2f2f2] active:bg-[#e9e9e9] ${popupItemMotion}`}
                          onClick={() => openSavedViewDialog(currentViewSettings)}
                          type="button"
                        >
                          <span aria-hidden="true" className="grid size-4 shrink-0 place-items-center rounded-full border border-current">
                            <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={12} strokeWidth={1.5} />
                          </span>
                          <span>Simpan sebagai tampilan baru</span>
                          <span aria-hidden="true" className="ml-auto flex shrink-0 items-center gap-1">
                            <kbd className="rounded bg-[#f0f0f0] px-1.5 py-0.5 text-[10px] font-medium text-muted">CTRL</kbd>
                            <kbd className="rounded bg-[#f0f0f0] px-1.5 py-0.5 text-[10px] font-medium text-muted">⇧</kbd>
                            <kbd className="rounded bg-[#f0f0f0] px-1.5 py-0.5 text-[10px] font-medium text-muted">S</kbd>
                          </span>
                        </button>
                      </RadixPopover.Content>
                    </RadixPopover.Portal>
                  </RadixPopover.Root>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
          <DialogTrigger>
            <AriaButton
              aria-label="Opsi tampilan"
              className={`grid size-7 shrink-0 cursor-pointer list-none place-items-center rounded-full text-ink hover:bg-[#f5f6f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
              type="button"
            >
              <HugeiconsIcon
                aria-hidden="true"
                color="currentColor"
                icon={Layout3ColumnIcon}
                size={18}
                strokeWidth={1.5}
              />
            </AriaButton>
            <AnimatePopover
              className="z-30 w-[min(288px,calc(100vw-2rem))] rounded-xl border border-line bg-white p-3 shadow-lg"
              offset={8}
              placement="bottom end"
            >
              <PopoverDialog aria-label="Opsi tampilan kategori" className="grid gap-2 outline-none">
                <div className="contents" ref={categoryOptionsPortalRef}>
                <div className="flex items-center justify-between gap-3 py-1">
                  <div className="flex items-center gap-2 text-sm text-ink">
                    <HugeiconsIcon aria-hidden="true" color="currentColor" icon={ArrowUpDownIcon} size={16} strokeWidth={1.5} />
                    <span>Urutkan berdasarkan</span>
                  </div>
                  <CategorySortCombobox sort={sort} onChange={setSort} portalContainer={categoryOptionsPortalRef} />
                </div>
              <div className="flex items-center justify-between gap-3 border-t border-line pt-2">
                <span className="text-sm text-ink">Filter penggunaan</span>
                <CategoryCombobox
                  className="min-w-28 justify-between"
                  id="category-usage-filter"
                  label="Filter penggunaan"
                  onChange={(value) => setFilter(value as CategoryFilter)}
                  options={categoryFilters.map((value) => ({ value, label: value }))}
                  portalContainer={categoryOptionsPortalRef}
                  value={filter}
                />
              </div>
              <div className="border-t border-line pt-2">
                <p className="mb-1 px-1 text-xs font-medium text-muted">Kolom</p>
                <div className="flex items-center justify-between gap-3 rounded-md px-1 py-1.5">
                  <span className="text-sm text-ink">Jumlah menu</span>
                  <button
                    aria-label={`${menuCountVisible ? "Sembunyikan" : "Tampilkan"} kolom Jumlah menu`}
                    aria-pressed={menuCountVisible}
                    className="grid size-7 cursor-pointer place-items-center rounded-md text-muted hover:bg-[#f2f2f2] hover:text-ink focus-visible:outline-2 focus-visible:outline-accent motion-safe:transition-[background-color,color,scale] motion-safe:duration-150 motion-safe:ease-out motion-safe:active:scale-[0.98]"
                    onClick={() => setMenuCountVisible((current) => !current)}
                    type="button"
                  >
                    <HugeiconsIcon
                      aria-hidden="true"
                      color="currentColor"
                      icon={menuCountVisible ? ViewIcon : ViewOffIcon}
                      size={16}
                      strokeWidth={1.5}
                    />
                  </button>
                </div>
              </div>
                </div>
              </PopoverDialog>
            </AnimatePopover>
          </DialogTrigger>
        </div>

        {savedViewsWarning ? (
          <p className="mt-2 text-xs text-[#795b08]" role="status">{savedViewsWarning}</p>
        ) : null}
        {viewNotice ? (
          <p className="mt-2 text-xs text-muted" role="status">{viewNotice}</p>
        ) : null}

        <div className="relative z-10">
        <AnimatePresence>
          {selectedCategories.length > 0 ? (
            <motion.div
              aria-label="Pilihan kategori"
              animate={shouldReduceMotion ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)", y: 0 }}
              className="absolute inset-x-0 -top-5 z-10 flex h-[84px] items-center gap-2 overflow-x-auto whitespace-nowrap rounded-b-[20px] border border-t-0 border-line bg-[#f8f9f8] pt-8 pr-3 pl-14 text-xs"
              exit={shouldReduceMotion ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)", y: -12 }}
              initial={shouldReduceMotion ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)", y: -12 }}
              role="group"
              transition={{ duration: 0.22, ease: [0.2, 0.8, 0, 1] }}
              key="category-selection-toolbar"
            >
              <RadixPopover.Root open={selectionCountOpen} onOpenChange={setSelectionCountOpen}>
                <RadixPopover.Trigger asChild>
                  <button
                    aria-expanded={selectionCountOpen}
                    className={`flex h-7 cursor-pointer items-center gap-1 rounded-full bg-[#f0f0f0] px-2.5 text-xs leading-4 font-medium text-ink hover:bg-[#e8e8e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                    type="button"
                  >
                    {showSelectedOnly
                      ? `Menampilkan ${selectedCategories.length} yang dipilih`
                      : `${selectedCategories.length} dipilih`}
                    <HugeiconsIcon aria-hidden="true" color="currentColor" icon={ChevronDownIcon} size={14} strokeWidth={1.5} />
                  </button>
                </RadixPopover.Trigger>
                <RadixPopover.Portal>
                  <RadixPopover.Content
                    align="start"
                    className="z-30 min-w-44 rounded-xl border border-line bg-white p-1.5 shadow-lg"
                    side="bottom"
                    sideOffset={4}
                  >
                    <button
                      className={`flex h-7 w-full items-center rounded-lg px-2.5 text-left text-xs leading-4 text-ink hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-accent ${popupItemMotion}`}
                      onClick={() => {
                        clearSelection();
                        setSelectionCountOpen(false);
                      }}
                      type="button"
                    >
                      Batal pilih semua
                    </button>
                  </RadixPopover.Content>
                </RadixPopover.Portal>
              </RadixPopover.Root>
              <button
                className={`inline-flex h-7 items-center rounded-full bg-[#f0f0f0] px-3 font-medium text-ink hover:bg-[#e8e8e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                onClick={() => setBulkDialog("edit")}
                type="button"
              >
                Edit massal
              </button>
              <RadixPopover.Root open={bulkActionsOpen} onOpenChange={setBulkActionsOpen}>
                <RadixPopover.Trigger asChild>
                  <button
                    aria-expanded={bulkActionsOpen}
                    aria-label="Tindakan lainnya"
                    className={`grid size-7 cursor-pointer place-items-center rounded-full bg-[#f0f0f0] text-ink hover:bg-[#e8e8e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                    title="Tindakan lainnya"
                    type="button"
                  >
                    <HugeiconsIcon aria-hidden="true" color="currentColor" icon={MoreHorizontalIcon} size={16} strokeWidth={1.5} />
                  </button>
                </RadixPopover.Trigger>
                <RadixPopover.Portal>
                  <RadixPopover.Content
                    align="end"
                    className="z-30 min-w-48 rounded-xl border border-line bg-white p-1.5 shadow-lg"
                    side="bottom"
                    sideOffset={4}
                  >
                    <button
                      className={`flex h-7 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-xs leading-4 text-[#c0392b] hover:bg-[#fff2f0] focus-visible:outline-2 focus-visible:outline-accent ${popupItemMotion}`}
                      onClick={() => {
                        setBulkActionsOpen(false);
                        setBulkDialog("delete");
                      }}
                      type="button"
                    >
                      <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Delete01Icon} size={14} strokeWidth={1.5} />
                      Hapus kategori
                    </button>
                  </RadixPopover.Content>
                </RadixPopover.Portal>
              </RadixPopover.Root>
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
            </motion.div>
          ) : null}
        </AnimatePresence>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left text-[13px]">
              <caption className="sr-only">Kategori menu Sajiola</caption>
              <thead>
                <tr className="bg-[#f3f4f3] text-muted">
                  <th className="w-10 rounded-l-lg px-3 py-2.5" scope="col">
                    <span className="group relative z-20 grid size-8 shrink-0 grid-cols-1 grid-rows-1 place-items-center rounded-lg transition-colors hover:bg-[#f2f2f2] motion-reduce:transition-none">
                      <input
                        aria-checked={sebagianTerpilih ? "mixed" : semuaTerpilih}
                        aria-label={`Pilih semua ${displayedCategories.length} kategori yang ditampilkan`}
                        checked={semuaTerpilih}
                        className="col-start-1 row-start-1 size-4 cursor-pointer place-self-center appearance-none rounded-sm border border-[#777] bg-white checked:border-[#1a1a1a] checked:bg-[#1a1a1a] indeterminate:border-[#1a1a1a] indeterminate:bg-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 forced-colors:appearance-auto"
                        disabled={displayedCategories.length === 0}
                        onChange={toggleSelectAll}
                        ref={selectAllRef}
                        type="checkbox"
                      />
                      <svg
                        aria-hidden="true"
                        className="pointer-events-none col-start-1 row-start-1 size-3 self-center justify-self-center stroke-white forced-colors:hidden"
                        fill="none"
                        viewBox="0 0 14 14"
                      >
                        <path
                          className="opacity-0 group-has-checked:opacity-100"
                          d="M3 8L6 11L11 3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                        />
                        <path
                          className="opacity-0 group-has-indeterminate:opacity-100"
                          d="M3 7H11"
                          strokeLinecap="round"
                          strokeWidth={2}
                        />
                      </svg>
                    </span>
                  </th>
                  <th
                    aria-sort={sort.key === "name" ? (sort.direction === "asc" ? "ascending" : "descending") : undefined}
                    className="px-3 py-2.5 font-medium"
                    scope="col"
                  >
                    <button
                      className={`inline-flex cursor-pointer items-center gap-1 text-left hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                      onClick={() => sortBy("name")}
                      type="button"
                    >
                      Kategori
                      <HugeiconsIcon
                        aria-hidden="true"
                        color="currentColor"
                        icon={sort.key === "name" ? (sort.direction === "asc" ? ArrowUp01Icon : ArrowDown01Icon) : ArrowUpDownIcon}
                        size={14}
                        strokeWidth={1.5}
                      />
                    </button>
                  </th>
                  <th className="w-32 px-3 py-2.5 font-medium last:rounded-r-lg" scope="col">
                    Menu aktif
                  </th>
                  <th className="w-48 px-3 py-2.5 font-medium last:rounded-r-lg" scope="col">
                    Harga
                  </th>
                  {menuCountVisible ? (
                    <th
                      aria-sort={sort.key === "count" ? (sort.direction === "asc" ? "ascending" : "descending") : undefined}
                      className="w-36 rounded-r-lg px-3 py-2.5 text-right font-medium"
                      scope="col"
                    >
                      <button
                        className={`inline-flex cursor-pointer items-center gap-1 text-right hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
                        onClick={() => sortBy("count")}
                        type="button"
                      >
                        Jumlah menu
                        <HugeiconsIcon
                          aria-hidden="true"
                          color="currentColor"
                          icon={sort.key === "count" ? (sort.direction === "asc" ? ArrowUp01Icon : ArrowDown01Icon) : ArrowUpDownIcon}
                          size={14}
                          strokeWidth={1.5}
                        />
                      </button>
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {!ready ? (
                  <tr>
                    <td
                      className="h-36 border-b border-line text-center text-sm text-muted"
                      colSpan={menuCountVisible ? 5 : 4}
                      role="status"
                    >
                      Memuat kategori…
                    </td>
                  </tr>
                ) : categories.length === 0 ? null : displayedCategories.length === 0 ? (
                  <tr>
                    <td
                      className="h-44 text-center text-sm text-muted"
                      colSpan={menuCountVisible ? 5 : 4}
                    >
                      {showSelectedOnly
                        ? "Belum ada kategori yang dipilih."
                        : "Tidak ada kategori yang cocok. Ubah pencarian atau filter."}
                    </td>
                  </tr>
                ) : (
                  displayedCategories.map((category) => {
                    const items = menusByCategory.get(category.id) ?? [];
                    const prices = items.flatMap((menu) =>
                      menu.variants.length ? menu.variants.map((variant) => variant.price) : [menu.price],
                    );
                    const rupiah = (value: number) => `Rp ${value.toLocaleString("id-ID")}`;
                    const low = Math.min(...prices);
                    const high = Math.max(...prices);
                    return (
                    <tr
                      className={`transition-colors motion-reduce:transition-none ${
                        selectedIds.includes(category.id)
                          ? "bg-[#f1f2f1] hover:bg-[#ebedeb]"
                          : "hover:bg-[#fafbfa]"
                      }`}
                      key={category.id}
                    >
                      <td className="border-b border-line px-3 py-3">
                        <span className="group grid size-8 shrink-0 grid-cols-1 grid-rows-1 place-items-center rounded-lg transition-colors hover:bg-[#f2f2f2] motion-reduce:transition-none">
                          <input
                            aria-label={`Pilih kategori ${category.name}`}
                            checked={selectedIds.includes(category.id)}
                            className="col-start-1 row-start-1 size-4 cursor-pointer place-self-center appearance-none rounded-sm border border-[#777] bg-white checked:border-[#1a1a1a] checked:bg-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent forced-colors:appearance-auto"
                            onChange={() => toggleSelection(category.id)}
                            type="checkbox"
                          />
                          <svg
                            aria-hidden="true"
                            className="pointer-events-none col-start-1 row-start-1 size-3 self-center justify-self-center stroke-white forced-colors:hidden"
                            fill="none"
                            viewBox="0 0 14 14"
                          >
                            <path
                              className="opacity-0 group-has-checked:opacity-100"
                              d="M3 8L6 11L11 3.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                            />
                          </svg>
                        </span>
                      </td>
                      <th className="border-b border-line px-3 py-3 font-medium text-ink" scope="row">
                        <span className="flex items-center gap-3">
                          <span aria-hidden="true" className="flex w-24 shrink-0 -space-x-3">
                            {(items.length ? items.slice(0, 3) : [null]).map((menu, index) =>
                              menu?.imageDataUrl ? (
                                <Image alt="" className="size-10 rounded-lg border-2 border-white bg-[#f5f6f5] object-cover" height={40} key={menu.id} src={menu.imageDataUrl} unoptimized width={40} />
                              ) : (
                                <span className={`grid size-10 place-items-center rounded-lg border-2 border-white text-muted ${menu ? "bg-[#f0f1f0]" : "bg-[#fafbfa]"}`} key={menu?.id ?? index}>
                                  <HugeiconsIcon color="currentColor" icon={RiceBowl01Icon} size={18} strokeWidth={1.5} />
                                </span>
                              ),
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="block">{category.name}</span>
                            {items.length ? (
                              <span className="mt-0.5 block max-w-md truncate text-xs font-normal text-muted">
                                {items.slice(0, 3).map((menu) => menu.name).join(", ")}
                                {items.length > 3 ? `, ${items.length - 3} lainnya` : ""}
                              </span>
                            ) : (
                              <span className="mt-0.5 block text-xs font-normal text-muted">
                                Belum ada menu.{" "}
                                <Link className="font-medium text-ink underline focus-visible:outline-2 focus-visible:outline-accent" href="/dashboard/menu/baru">
                                  Tambah menu
                                </Link>
                              </span>
                            )}
                          </span>
                        </span>
                      </th>
                      <td className="border-b border-line px-3 py-3 text-muted">
                        {items.filter((menu) => menu.status === "Aktif").length}
                      </td>
                      <td className="whitespace-nowrap border-b border-line px-3 py-3 text-muted">
                        {prices.length === 0 ? "—" : low === high ? rupiah(low) : `${rupiah(low)} - ${rupiah(high)}`}
                      </td>
                      {menuCountVisible ? (
                        <td className="border-b border-line px-3 py-3 text-right text-muted">
                          {menuCounts.get(category.id) ?? 0}
                        </td>
                      ) : null}
                    </tr>
                    );
                  })
                )}
              </tbody>
          </table>
        </div>
        {ready && categories.length === 0 ? (
          <DaftarKosong
            aksi={{ label: "Tambah kategori", onClick: () => setCategoryInputOpen(true) }}
            gambar="/assets/sajiola-empty-kategori.svg"
            judul="Belum ada kategori"
            keterangan="Tambahkan kategori untuk mengelompokkan menu."
          />
        ) : null}
        </section>
      </div>
      <AnimateDialog.Portal>
        <AnimateDialog.Backdrop className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px]" />
        <AnimateDialog.Popup
          className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[min(620px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[20px] border-0 bg-white p-5 shadow-[0_16px_48px_rgba(0,0,0,0.24)] focus:outline-none"
          from="top"
        >
          <div className="flex items-start justify-between gap-4">
            <AnimateDialog.Title className="text-[16px] leading-6 font-semibold text-[#101010]">
              Simpan sebagai tampilan baru
            </AnimateDialog.Title>
            <AnimateDialog.Close
              aria-label="Tutup"
              className={`-mt-1 -mr-1 grid size-8 shrink-0 place-items-center rounded-full text-[#4a4a4a] hover:bg-[#f2f2f2] hover:text-[#101010] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010] ${buttonMotion}`}
              type="button"
            >
              <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Cancel01Icon} size={16} strokeWidth={1.5} />
            </AnimateDialog.Close>
          </div>
          <AnimateDialog.Description className="sr-only">
            Beri nama untuk tampilan kategori yang akan disimpan.
          </AnimateDialog.Description>
          <div className="mt-4">
            <form id="menu-category-view-save-form" noValidate onSubmit={submitSavedView}>
              <label className="block text-[13px] font-medium text-ink" htmlFor="kategori-view-name">
                Nama tampilan
                <input
                  aria-describedby={saveViewError ? "kategori-view-error" : undefined}
                  aria-invalid={Boolean(saveViewError)}
                  autoComplete="off"
                  autoFocus
                  className="mt-1.5 h-9 w-full rounded-lg border border-line px-3 text-sm font-normal text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                  id="kategori-view-name"
                  maxLength={80}
                  onChange={(event) => {
                    setSaveViewName(event.target.value);
                    setSaveViewError("");
                  }}
                  value={saveViewName}
                />
              </label>
              {saveViewError ? (
                <p className="mt-2 text-xs text-[#a33535]" id="kategori-view-error" role="alert">
                  {saveViewError}
                </p>
              ) : null}
            </form>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <AnimateDialog.Close
              className={`inline-flex h-8 items-center justify-center rounded-full border border-line bg-white px-3 text-sm font-medium text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
              type="button"
            >
              Batal
            </AnimateDialog.Close>
            <button
              className={`inline-flex h-8 items-center justify-center rounded-full bg-black px-3 text-sm font-medium text-white hover:bg-[#303030] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
              disabled={!saveViewName.trim()}
              form="menu-category-view-save-form"
              type="submit"
            >
              Simpan tampilan
            </button>
          </div>
        </AnimateDialog.Popup>
      </AnimateDialog.Portal>
      <CategoryBulkDialog
        buka={bulkDialog === "edit"}
        footer={
          <>
            <button
              className={`inline-flex h-8 items-center justify-center rounded-full border border-line bg-white px-3 text-sm font-medium text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
              onClick={() => setBulkDialog(null)}
              type="button"
            >
              Batal
            </button>
            <button
              className={`inline-flex h-8 items-center justify-center rounded-full bg-black px-3 text-sm font-medium text-white hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
              onClick={() => notifyCategoryAction("Edit massal kategori")}
              type="button"
            >
              Simpan perubahan
            </button>
          </>
        }
        judul="Edit massal kategori"
        onTutup={() => setBulkDialog(null)}
      >
        <p className="mb-3 text-sm text-muted">Preview editor. Perubahan data akan dihubungkan ke backend.</p>
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-80 text-left text-sm">
            <thead>
              <tr className="bg-[#f3f4f3] text-muted">
                <th className="px-3 py-2 font-medium">Kategori</th>
                <th className="px-3 py-2 text-right font-medium">Jumlah menu</th>
              </tr>
            </thead>
            <tbody>
              {selectedCategories.map((category) => (
                <tr className="border-t border-line" key={category.id}>
                  <td className="px-3 py-2 text-ink">{category.name}</td>
                  <td className="px-3 py-2 text-right text-muted">{menuCounts.get(category.id) ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CategoryBulkDialog>
      <CategoryBulkDialog
        buka={bulkDialog === "delete"}
        footer={
          <>
            <button
              className={`inline-flex h-8 items-center justify-center rounded-full border border-line bg-white px-3 text-sm font-medium text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
              onClick={() => setBulkDialog(null)}
              type="button"
            >
              Batal
            </button>
            <button
              className={`inline-flex h-8 items-center justify-center rounded-full bg-[#b42318] px-3 text-sm font-medium text-white hover:bg-[#982018] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${buttonMotion}`}
              onClick={() => notifyCategoryAction("Hapus kategori")}
              type="button"
            >
              Hapus kategori
            </button>
          </>
        }
        judul={`Hapus ${selectedCategories.length} kategori?`}
        onTutup={() => setBulkDialog(null)}
      >
        <p className="text-sm text-muted">
          Konfirmasi tampil sebagai preview. Penghapusan kategori dan penyesuaian menu belum mengubah data sampai backend dihubungkan.
        </p>
      </CategoryBulkDialog>
    </AnimateDialog.Root>
  );
}
