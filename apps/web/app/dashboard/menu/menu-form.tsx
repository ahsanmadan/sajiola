"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Combobox } from "@animate-ui/react/primitives/base-ui/combobox";
import { toast } from "sonner";
import {
  Add01Icon,
  ArchiveIcon,
  ArrowLeft01Icon,
  Cancel01Icon,
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  Clock01Icon,
  Copy01Icon,
  Delete01Icon,
  FilterHorizontalIcon,
  Loading03Icon,
  MoreHorizontalIcon,
  RiceBowl01Icon,
  Search01Icon,
  UnfoldMoreIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  DropdownMenu as AnimateDropdownMenu,
  Popover as AnimatePopover,
} from "@animate-ui/react/primitives/radix-ui";
import { Dialog } from "@/components/animate-ui/dialog";
import { Toaster } from "@/components/ui/sonner";
import { DashboardSelect } from "../components/dashboard-select";
import { calculateUnitPrice, formatRupiah, menuDescriptionText } from "./menu-utils";
import {
  useMenuCatalog,
  type BarcodeType,
  type InventoryAdjustmentReason,
  type MenuUnit,
  type MenuRecord,
  type MenuService,
  type MenuStatus,
  type StockAdjustment,
  type MenuImage,
} from "./menu-catalog";
import { maxPhotos, MenuPhotos, readPhotos } from "./menu-photos";

type FormVariant = {
  id: string;
  label: string;
  price: string;
  stockByLocation: Record<string, number>;
};
type FormBarcode = { id: string; value: string; type: BarcodeType };

type Fields = {
  name: string;
  description: string;
  categoryId: string;
  service: MenuService;
  price: string;
  portionLabel: string;
  status: MenuStatus;
  collections: string[];
  tags: string[];
  compareAtPrice: string;
  costPerItem: string;
  unitPrice: {
    quantity: string;
    unit: MenuUnit;
    baseQuantity: string;
    baseUnit: MenuUnit;
  } | null;
  taxable: boolean;
  inventoryTracked: boolean;
  continueSellingWhenOutOfStock: boolean;
  sku: string;
  barcodes: FormBarcode[];
  physical: boolean;
  weight: string;
  weightUnit: "g" | "kg" | "lb" | "oz";
  dimensions: { length: string; width: string; height: string };
  dimensionsUnit: "cm" | "in";
  packageName: string;
  deliveryAreas: string[];
  originLocationId: string;
  hsCode: string;
  optionName: string;
  variants: FormVariant[];
  stockByLocation: Record<string, number>;
  photos: MenuImage[];
};

const initialFields: Fields = {
  photos: [],
  name: "",
  description: "",
  categoryId: "",
  service: "Keduanya",
  price: "",
  portionLabel: "1 porsi",
  status: "Tidak terdaftar",
  collections: [],
  tags: [],
  compareAtPrice: "",
  costPerItem: "",
  unitPrice: null,
  taxable: true,
  inventoryTracked: true,
  continueSellingWhenOutOfStock: false,
  sku: "",
  barcodes: [],
  physical: true,
  weight: "0",
  weightUnit: "kg",
  dimensions: { length: "", width: "", height: "" },
  dimensionsUnit: "cm",
  packageName: "",
  deliveryAreas: [],
  originLocationId: "",
  hsCode: "",
  optionName: "Pilihan",
  variants: [],
  stockByLocation: {},
};

const noCategoryValue = "__tanpa-kategori__";
const noPackageValue = "__tanpa-kemasan__";
function formatMoneyInput(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 15);
  return digits ? new Intl.NumberFormat("id-ID").format(Number(digits)) : "";
}

function parseMoneyInput(value: string) {
  return value.replace(/\D/g, "").slice(0, 15);
}

const menuStatusOptions: { value: MenuStatus; description: string }[] = [
  { value: "Aktif", description: "Siap dijual dan dapat dipilih dalam draf pesanan." },
  { value: "Draf", description: "Belum siap dijual dan tidak dapat dipilih dalam draf pesanan." },
  {
    value: "Tidak terdaftar",
    description: "Tetap bisa dipilih untuk draf pesanan, tetapi tidak ditampilkan di katalog publik.",
  },
];
const inventoryAdjustmentModes = ["Atur ke", "Tambah", "Kurangi"] as const;
const inventoryAdjustmentReasons: InventoryAdjustmentReason[] = [
  "Koreksi",
  "Penghitungan",
  "Diterima",
  "Stok ulang pengembalian",
  "Rusak",
  "Pencurian atau kehilangan",
  "Promosi atau donasi",
];
const MenuDescriptionEditor = dynamic(() => import("./menu-description-editor"), {
  ssr: false,
});
const menuMediaDecorations = [
  {
    src: "/assets/menu-demo/burger.png",
    size: "size-10 sm:size-[51px]",
    hoverShift: "group-hover/media-upload:translate-x-[104px] sm:group-hover/media-upload:translate-x-[138px]",
  },
  {
    src: "/assets/menu-demo/boba.png",
    size: "size-9 sm:size-[44px]",
    hoverShift: "group-hover/media-upload:translate-x-[54px] sm:group-hover/media-upload:translate-x-[66px]",
  },
  {
    src: "/assets/menu-demo/ayam-goreng.png",
    size: "size-[42px] sm:size-[54px]",
    hoverShift: "group-hover/media-upload:-translate-x-[57px] sm:group-hover/media-upload:-translate-x-[71px]",
  },
  {
    src: "/assets/menu-demo/donat.png",
    size: "size-10 sm:size-[52px]",
    hoverShift: "group-hover/media-upload:-translate-x-[110px] sm:group-hover/media-upload:-translate-x-[149px]",
  },
] as const;

function sameFields(left: Fields, right: Fields) {
  return (
    left.name === right.name &&
    left.description === right.description &&
    left.categoryId === right.categoryId &&
    left.service === right.service &&
    left.price === right.price &&
    left.portionLabel === right.portionLabel &&
    left.status === right.status &&
    left.collections.length === right.collections.length &&
    left.collections.every((value, index) => value === right.collections[index]) &&
    left.tags.length === right.tags.length &&
    left.tags.every((value, index) => value === right.tags[index]) &&
    left.compareAtPrice === right.compareAtPrice &&
    left.costPerItem === right.costPerItem &&
    JSON.stringify(left.unitPrice) === JSON.stringify(right.unitPrice) &&
    left.taxable === right.taxable &&
    left.inventoryTracked === right.inventoryTracked &&
    left.continueSellingWhenOutOfStock === right.continueSellingWhenOutOfStock &&
    left.sku === right.sku &&
    JSON.stringify(left.barcodes) === JSON.stringify(right.barcodes) &&
    left.physical === right.physical &&
    left.weight === right.weight &&
    left.weightUnit === right.weightUnit &&
    JSON.stringify(left.dimensions) === JSON.stringify(right.dimensions) &&
    left.dimensionsUnit === right.dimensionsUnit &&
    left.packageName === right.packageName &&
    left.deliveryAreas.length === right.deliveryAreas.length &&
    left.deliveryAreas.every((value, index) => value === right.deliveryAreas[index]) &&
    left.originLocationId === right.originLocationId &&
    left.hsCode === right.hsCode &&
    left.optionName === right.optionName &&
    JSON.stringify(left.variants) === JSON.stringify(right.variants) &&
    JSON.stringify(left.stockByLocation) === JSON.stringify(right.stockByLocation) &&
    JSON.stringify(left.photos) === JSON.stringify(right.photos)
  );
}

function fieldsFromMenu(menu: MenuRecord): Fields {
  return {
    name: menu.name,
    description: menu.description,
    categoryId: menu.categoryId,
    service: menu.service,
    price: String(menu.price),
    portionLabel: menu.portionLabel,
    status: menu.status,
    collections: [...menu.collections],
    tags: [...menu.tags],
    compareAtPrice: menu.compareAtPrice === undefined ? "" : String(menu.compareAtPrice),
    costPerItem: menu.costPerItem === undefined ? "" : String(menu.costPerItem),
    unitPrice: menu.unitPrice
      ? {
          quantity: String(menu.unitPrice.quantity),
          unit: menu.unitPrice.unit,
          baseQuantity: String(menu.unitPrice.baseQuantity),
          baseUnit: menu.unitPrice.baseUnit,
        }
      : null,
    taxable: menu.taxable,
    inventoryTracked: menu.inventoryTracked,
    continueSellingWhenOutOfStock: menu.continueSellingWhenOutOfStock,
    sku: menu.sku,
    barcodes: menu.barcodes.map((barcode) => ({ ...barcode })),
    physical: menu.physical,
    weight: String(menu.weight),
    weightUnit: menu.weightUnit,
    dimensions: {
      length: menu.dimensions ? String(menu.dimensions.length) : "",
      width: menu.dimensions ? String(menu.dimensions.width) : "",
      height: menu.dimensions ? String(menu.dimensions.height) : "",
    },
    dimensionsUnit: menu.dimensionsUnit,
    packageName: menu.packageName,
    deliveryAreas: [...menu.deliveryAreas],
    originLocationId: menu.originLocationId,
    hsCode: menu.hsCode,
    optionName: menu.optionName,
    variants: menu.variants.map((variant) => ({
      id: variant.id,
      label: variant.label,
      price: String(variant.price),
      stockByLocation: { ...variant.stockByLocation },
    })),
    stockByLocation: { ...menu.stockByLocation },
    photos: menu.imageDataUrl
      ? [
          { src: menu.imageDataUrl, name: menu.imageName ?? "Foto menu", alt: menu.imageAlt ?? "" },
          ...(menu.extraImages ?? []),
        ]
      : [],
  };
}

export function MenuForm({ menuId }: { menuId?: string }) {
  const router = useRouter();
  const {
    addCollection,
    addMenu,
    categories,
    collections: catalogCollections,
    inventoryHistory,
    locations,
    menus,
    ready,
    storageWarning,
    updateMenu,
  } = useMenuCatalog();
  const [createdMenu, setCreatedMenu] = useState<MenuRecord>();
  const activeMenuId = menuId ?? createdMenu?.id;
  const existing = activeMenuId
    ? menus.find((menu) => menu.id === activeMenuId) ??
      (createdMenu?.id === activeMenuId ? createdMenu : undefined)
    : undefined;
  const activeMenuIndex = activeMenuId
    ? menus.findIndex((menu) => menu.id === activeMenuId)
    : -1;
  const previousMenuId = activeMenuIndex > 0 ? menus[activeMenuIndex - 1]?.id : undefined;
  const nextMenuId = activeMenuIndex >= 0 ? menus[activeMenuIndex + 1]?.id : undefined;
  const [fields, setFields] = useState<Fields>(initialFields);
  const [savedFields, setSavedFields] = useState<Fields>(initialFields);
  const [compareAtPriceOpen, setCompareAtPriceOpen] = useState(false);
  const [costPerItemOpen, setCostPerItemOpen] = useState(false);
  const [unitPriceOpen, setUnitPriceOpen] = useState(false);
  const [unitPriceDraft, setUnitPriceDraft] = useState<Fields["unitPrice"]>(null);
  const [optionCreateOpen, setOptionCreateOpen] = useState(false);
  const [optionDraftStep, setOptionDraftStep] = useState<"name" | "values">("name");
  const [optionDraftName, setOptionDraftName] = useState("");
  const [optionDraftValue, setOptionDraftValue] = useState("");
  const [optionDraftValues, setOptionDraftValues] = useState<string[]>([]);
  const [optionDraftError, setOptionDraftError] = useState("");
  const [skuOpen, setSkuOpen] = useState(false);
  const [barcodeOpen, setBarcodeOpen] = useState(false);
  const [inventoryLocationId, setInventoryLocationId] = useState("");
  const [inventoryVariantId, setInventoryVariantId] = useState("");
  const [inventoryAdjustmentOpen, setInventoryAdjustmentOpen] = useState(false);
  const [inventoryDraftLocationId, setInventoryDraftLocationId] = useState("");
  const [inventoryAdjustmentMode, setInventoryAdjustmentMode] =
    useState<(typeof inventoryAdjustmentModes)[number]>("Atur ke");
  const [inventoryQuantityDraft, setInventoryQuantityDraft] = useState("0");
  const [inventoryAdjustmentReason, setInventoryAdjustmentReason] =
    useState<InventoryAdjustmentReason>("Koreksi");
  const [inventoryError, setInventoryError] = useState("");
  const [pendingStockAdjustments, setPendingStockAdjustments] = useState<StockAdjustment[]>([]);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [categorySearch, setCategorySearch] = useState("");
  const [fieldsMenuId, setFieldsMenuId] = useState<string>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imageError, setImageError] = useState("");
  const [photoBusy, setPhotoBusy] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [saveBarShakeKey, setSaveBarShakeKey] = useState(0);
  const [stickyHeaderRaised, setStickyHeaderRaised] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState(false);
  const [editorRevision, setEditorRevision] = useState(0);
  const [moreActionsOpen, setMoreActionsOpen] = useState(false);
  const [showActionsTooltip, setShowActionsTooltip] = useState(false);
  const [collectionSearch, setCollectionSearch] = useState("");
  const [collectionDraftName, setCollectionDraftName] = useState("");
  const [collectionCreateOpen, setCollectionCreateOpen] = useState(false);
  const [tagSearch, setTagSearch] = useState("");
  const [deliveryAreaDraft, setDeliveryAreaDraft] = useState("");
  const [packageDraftName, setPackageDraftName] = useState("");
  const [packageCreateOpen, setPackageCreateOpen] = useState(false);
  const [deliveryAreasOpen, setDeliveryAreasOpen] = useState(false);
  const [hsCodeOpen, setHsCodeOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stickyHeaderSentinelRef = useRef<HTMLDivElement>(null);
  const dirty = !sameFields(fields, savedFields);
  const primaryLocationId = locations.find((location) => location.isPrimary)?.id ?? locations[0]?.id ?? "";
  const currentInventoryLocationId =
    locations.some((location) => location.id === inventoryLocationId)
      ? inventoryLocationId
      : primaryLocationId;
  const activeInventoryVariant =
    fields.variants.find((variant) => variant.id === inventoryVariantId) ?? fields.variants[0];
  const activeInventoryVariantId = activeInventoryVariant?.id;
  const activeInventoryQuantity = activeInventoryVariant
    ? activeInventoryVariant.stockByLocation[currentInventoryLocationId] ?? 0
    : fields.stockByLocation[currentInventoryLocationId] ?? 0;
  const menuInventoryHistory = activeMenuId
    ? inventoryHistory.filter((entry) => entry.menuId === activeMenuId).slice(-30).reverse()
    : [];
  const categoryOptions = [
    { value: noCategoryValue, label: "Tanpa kategori" },
    ...categories.map((category) => ({ value: category.id, label: category.name })),
  ];
  const selectedCategoryValue = fields.categoryId || noCategoryValue;
  const categoryLabel = (value: string) =>
    categoryOptions.find((option) => option.value === value)?.label ?? "Tanpa kategori";
  const collectionOptions = Array.from(
    new Map(
      [...fields.collections, ...catalogCollections].map((name) => [
        name.toLocaleLowerCase("id-ID"),
        name,
      ]),
    ).values(),
  );
  const tagOptions = Array.from(
    new Map(
      [...fields.tags, ...menus.flatMap((menu) => menu.tags)].map((tag) => [
        tag.toLocaleLowerCase("id-ID"),
        tag,
      ]),
    ).values(),
  );
  const packageOptions = Array.from(
    new Map(
      [...menus.map((menu) => menu.packageName), fields.packageName]
        .filter((name) => name.trim())
        .map((name) => [name.toLocaleLowerCase("id-ID"), name] as const),
    ).values(),
  );
  const unitPriceReference = fields.variants.length
    ? Math.min(...fields.variants.map((variant) => Number(variant.price)))
    : Number(fields.price);
  const unitPricePreview = unitPriceOpen ? unitPriceDraft : fields.unitPrice;
  const unitPriceAmount = unitPricePreview
    ? calculateUnitPrice(
        unitPriceReference,
        Number(unitPricePreview.quantity),
        unitPricePreview.unit,
        Number(unitPricePreview.baseQuantity),
        unitPricePreview.baseUnit,
      )
    : null;

  useEffect(() => {
    if (!locations.length) return;
    if (!locations.some((location) => location.id === inventoryLocationId)) {
      setInventoryLocationId(primaryLocationId);
    }
  }, [inventoryLocationId, locations, primaryLocationId]);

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
    if (ready && existing) {
      const restoredFields = fieldsFromMenu(existing);
      setFields(restoredFields);
      setSavedFields(restoredFields);
      setCompareAtPriceOpen(false);
      setCostPerItemOpen(false);
      setUnitPriceOpen(false);
      setUnitPriceDraft(null);
      setSkuOpen(false);
      setBarcodeOpen(false);
      setInventoryVariantId(restoredFields.variants[0]?.id ?? "");
      setInventoryAdjustmentOpen(false);
      setPendingStockAdjustments([]);
      setFieldsMenuId(existing.id);
    }
  }, [existing, ready]);

  useEffect(() => {
    if (!saveFeedback) return;
    setSaveFeedback(false);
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
  }, [saveFeedback, storageWarning]);

  function update<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: "" }));
  }

  function saveCollection() {
    const name = collectionDraftName.trim();
    if (!name || name.length > 80) return;
    const collection = addCollection(name);
    if (!collection) return;
    if (
      !fields.collections.some(
        (current) => current.toLocaleLowerCase("id-ID") === collection.toLocaleLowerCase("id-ID"),
      )
    ) {
      update("collections", [...fields.collections, collection]);
    }
    setCollectionDraftName("");
    setCollectionSearch("");
    setCollectionCreateOpen(false);
  }

  function addTag() {
    const tag = tagSearch.trim();
    if (!tag || tag.length > 80) return;
    if (
      !fields.tags.some(
        (current) => current.toLocaleLowerCase("id-ID") === tag.toLocaleLowerCase("id-ID"),
      )
    ) {
      update("tags", [...fields.tags, tag]);
    }
    setTagSearch("");
  }

  function addDeliveryArea() {
    const area = deliveryAreaDraft.trim();
    if (!area || area.length > 80 || fields.deliveryAreas.length >= 50) return;
    if (
      fields.deliveryAreas.some(
        (current) => current.toLocaleLowerCase("id-ID") === area.toLocaleLowerCase("id-ID"),
      )
    ) {
      setDeliveryAreaDraft("");
      return;
    }
    update("deliveryAreas", [...fields.deliveryAreas, area]);
    setDeliveryAreaDraft("");
  }

  function savePackageName() {
    const name = packageDraftName.trim();
    if (!name || name.length > 120) return;
    update("packageName", name);
    setPackageDraftName("");
    setPackageCreateOpen(false);
  }

  function openInventoryAdjustment() {
    setInventoryDraftLocationId(currentInventoryLocationId);
    setInventoryQuantityDraft(String(activeInventoryQuantity));
    setInventoryAdjustmentMode("Atur ke");
    setInventoryAdjustmentReason("Koreksi");
    setInventoryError("");
    setInventoryAdjustmentOpen(true);
  }

  function applyInventoryAdjustment() {
    const amount = Number(inventoryQuantityDraft);
    if (!Number.isSafeInteger(amount) || amount < 0) {
      setInventoryError("Masukkan jumlah porsi 0 atau lebih.");
      return;
    }
    const currentQuantity = activeInventoryVariant
      ? activeInventoryVariant.stockByLocation[inventoryDraftLocationId] ?? 0
      : fields.stockByLocation[inventoryDraftLocationId] ?? 0;
    const nextQuantity =
      inventoryAdjustmentMode === "Tambah"
        ? currentQuantity + amount
        : inventoryAdjustmentMode === "Kurangi"
          ? currentQuantity - amount
          : amount;
    if (!Number.isSafeInteger(nextQuantity) || nextQuantity < 0) {
      setInventoryError("Jumlah porsi tidak boleh kurang dari 0.");
      return;
    }

    const variantId = activeInventoryVariant?.id;
    if (variantId) {
      update(
        "variants",
        fields.variants.map((variant) =>
          variant.id === variantId
            ? {
                ...variant,
                stockByLocation: {
                  ...variant.stockByLocation,
                  [inventoryDraftLocationId]: nextQuantity,
                },
              }
            : variant,
        ),
      );
    } else {
      update("stockByLocation", {
        ...fields.stockByLocation,
        [inventoryDraftLocationId]: nextQuantity,
      });
    }
    if (nextQuantity !== currentQuantity) {
      setPendingStockAdjustments((current) => [
        ...current.filter(
          (adjustment) =>
            adjustment.locationId !== inventoryDraftLocationId ||
            adjustment.variantId !== variantId,
        ),
        {
          locationId: inventoryDraftLocationId,
          ...(variantId ? { variantId } : {}),
          reason: inventoryAdjustmentReason,
        },
      ]);
    }
    setInventoryLocationId(inventoryDraftLocationId);
    setInventoryAdjustmentOpen(false);
    setInventoryError("");
  }

  function changeDimensionsUnit(nextUnit: Fields["dimensionsUnit"]) {
    if (nextUnit === fields.dimensionsUnit) return;
    const factor = nextUnit === "in" ? 1 / 2.54 : 2.54;
    const dimensions = Object.fromEntries(
      Object.entries(fields.dimensions).map(([key, value]) => [
        key,
        value.trim() && Number.isFinite(Number(value))
          ? String(Math.round(Number(value) * factor * 100) / 100)
          : value,
      ]),
    ) as Fields["dimensions"];
    update("dimensions", dimensions);
    update("dimensionsUnit", nextUnit);
  }

  function changeWeightUnit(nextUnit: Fields["weightUnit"]) {
    if (nextUnit === fields.weightUnit) return;
    const toGrams: Record<Fields["weightUnit"], number> = {
      g: 1,
      kg: 1000,
      lb: 453.59237,
      oz: 28.349523125,
    };
    const weight = Number(fields.weight);
    if (Number.isFinite(weight)) {
      update("weight", String(Math.round((weight * toGrams[fields.weightUnit] / toGrams[nextUnit]) * 1000) / 1000));
    }
    update("weightUnit", nextUnit);
  }

  function openBarcodePanel() {
    const emptyBarcode = { id: crypto.randomUUID(), value: "", type: "Kustom" as const };
    setFields((current) =>
      current.barcodes.length
        ? current
        : {
            ...current,
            barcodes: [emptyBarcode],
          },
    );
    setBarcodeOpen(true);
  }

  function closeBarcodePanel() {
    setFields((current) => ({
      ...current,
      barcodes: current.barcodes.filter((barcode) => barcode.value.trim()),
    }));
    setBarcodeOpen(false);
  }

  function addBarcodeEntry() {
    const emptyBarcode = { id: crypto.randomUUID(), value: "", type: "Kustom" as const };
    setFields((current) =>
      current.barcodes.length >= 20
        ? current
        : {
            ...current,
            barcodes: [...current.barcodes, emptyBarcode],
          },
    );
  }

  function openOptionEditor() {
    setOptionDraftStep(fields.variants.length ? "values" : "name");
    setOptionDraftName(fields.variants.length ? fields.optionName : "");
    setOptionDraftValue("");
    setOptionDraftValues([]);
    setOptionDraftError("");
    setOptionCreateOpen(true);
  }

  function closeOptionEditor() {
    setOptionCreateOpen(false);
    setOptionDraftName("");
    setOptionDraftValue("");
    setOptionDraftValues([]);
    setOptionDraftError("");
    setOptionDraftStep("name");
  }

  function addOptionDraftValue() {
    const value = optionDraftValue.trim();
    if (!value) return;
    if (
      fields.variants.length + optionDraftValues.length >= 100 ||
      [...fields.variants.map((variant) => variant.label), ...optionDraftValues].some(
        (label) => label.trim().toLocaleLowerCase("id-ID") === value.toLocaleLowerCase("id-ID"),
      )
    ) {
      setOptionDraftError(
        fields.variants.length + optionDraftValues.length >= 100
          ? "Maksimal 100 pilihan menu."
          : "Nilai pilihan harus unik.",
      );
      return;
    }
    setOptionDraftValues((current) => [...current, value]);
    setOptionDraftValue("");
    setOptionDraftError("");
  }

  function saveOptionDraft() {
    const name = optionDraftName.trim();
    if (!name || name.length > 80) {
      setOptionDraftStep("name");
      setOptionDraftError("Nama opsi wajib diisi, maksimal 80 karakter.");
      return;
    }
    if (!optionDraftValues.length) {
      setOptionDraftStep("values");
      setOptionDraftError("Tambahkan setidaknya satu nilai opsi.");
      return;
    }
    if (fields.variants.length + optionDraftValues.length > 100) {
      setOptionDraftError("Maksimal 100 pilihan menu.");
      return;
    }

    setFields((current) => ({
      ...current,
      optionName: current.variants.length ? current.optionName : name,
      variants: [
        ...current.variants,
        ...optionDraftValues.map((label, index) => ({
          id: crypto.randomUUID(),
          label,
          price: current.price,
          stockByLocation:
            current.variants.length === 0 &&
            index === 0 &&
            Object.keys(current.stockByLocation).length
              ? { ...current.stockByLocation }
              : Object.fromEntries(locations.map((location) => [location.id, 0])),
        })),
      ],
    }));
    closeOptionEditor();
  }

  function removeVariant(id: string) {
    setFields((current) => {
      const removed = current.variants.find((variant) => variant.id === id);
      const variants = current.variants.filter((variant) => variant.id !== id);
      return {
        ...current,
        ...(variants.length === 0 && removed ? { price: removed.price } : {}),
        ...(variants.length === 0 && removed
          ? { stockByLocation: { ...removed.stockByLocation } }
          : {}),
        variants,
      };
    });
  }

  async function pilihFoto(files: File[]) {
    if (fileInputRef.current) fileInputRef.current.value = "";
    const room = maxPhotos - fields.photos.length - photoBusy;
    if (files.length === 0 || room <= 0) return;
    const chosen = files.slice(0, room);
    setImageError("");
    setPhotoBusy((count) => count + chosen.length);
    const { photos, error } = await readPhotos(chosen);
    setFields((current) => ({ ...current, photos: [...current.photos, ...photos].slice(0, maxPhotos) }));
    setPhotoBusy((count) => count - chosen.length);
    setImageError(error || (files.length > room ? `Maksimal ${maxPhotos} foto.` : ""));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const nextErrors: Record<string, string> = {};
    const price = Number(fields.price);
    const compareAtPrice = fields.compareAtPrice.trim() ? Number(fields.compareAtPrice) : undefined;
    const costPerItem = fields.costPerItem.trim() ? Number(fields.costPerItem) : undefined;
    const weight = fields.physical ? Number(fields.weight) : existing?.weight ?? 0;
    const variantPrices = fields.variants.map((variant) => Number(variant.price));
    const dimensionValues = [
      fields.dimensions.length.trim(),
      fields.dimensions.width.trim(),
      fields.dimensions.height.trim(),
    ];
    if (!fields.name.trim()) nextErrors.name = "Masukkan nama menu.";
    else if (fields.name.trim().length > 120) {
      nextErrors.name = "Nama menu maksimal 120 karakter.";
    }
    if (menuDescriptionText(fields.description).length > 1200) {
      nextErrors.description = "Deskripsi menu maksimal 1.200 karakter.";
    }
    if (!fields.portionLabel.trim()) {
      nextErrors.portionLabel = "Masukkan ukuran porsi.";
    }
    if (
      fields.variants.length === 0 &&
      (!Number.isSafeInteger(price) || price <= 0)
    ) {
      nextErrors.price = "Masukkan harga dalam rupiah, lebih dari 0.";
    }
    if (
      compareAtPrice !== undefined &&
      (!Number.isSafeInteger(compareAtPrice) || compareAtPrice < 1)
    ) {
      nextErrors.compareAtPrice = "Masukkan harga banding dalam rupiah bulat lebih dari 0.";
    }
    if (
      costPerItem !== undefined &&
      (!Number.isSafeInteger(costPerItem) || costPerItem < 0)
    ) {
      nextErrors.costPerItem = "Masukkan biaya 0 atau lebih dalam rupiah bulat.";
    }
    if (
      fields.unitPrice &&
      (!Number.isFinite(Number(fields.unitPrice.quantity)) ||
        Number(fields.unitPrice.quantity) <= 0 ||
        !Number.isFinite(Number(fields.unitPrice.baseQuantity)) ||
        Number(fields.unitPrice.baseQuantity) <= 0 ||
        calculateUnitPrice(
          1,
          Number(fields.unitPrice.quantity),
          fields.unitPrice.unit,
          Number(fields.unitPrice.baseQuantity),
          fields.unitPrice.baseUnit,
        ) === null)
    ) {
      nextErrors.unitPrice = "Jumlah harus lebih dari 0 dan satuannya harus sejenis.";
    }
    if (fields.physical && (!Number.isFinite(weight) || weight < 0)) {
      nextErrors.weight = "Berat harus 0 atau lebih.";
    }
    if (fields.physical && dimensionValues.some(Boolean)) {
      if (
        dimensionValues.some((value) => !value || !Number.isFinite(Number(value)) || Number(value) <= 0)
      ) {
        nextErrors.dimensions = "Isi panjang, lebar, dan tinggi dengan angka lebih dari 0.";
      }
    }
    if (fields.deliveryAreas.length > 50) {
      nextErrors.deliveryAreas = "Maksimal 50 area pengantaran.";
    }
    if (fields.packageName.trim().length > 120) {
      nextErrors.packageName = "Nama kemasan maksimal 120 karakter.";
    }
    if (fields.sku.length > 80) nextErrors.sku = "SKU maksimal 80 karakter.";
    const filledBarcodes = fields.barcodes.filter((barcode) => barcode.value.trim());
    if (
      filledBarcodes.length > 20 ||
      filledBarcodes.some((barcode) => barcode.value.length > 80) ||
      new Set(filledBarcodes.map((barcode) => barcode.value.trim().toLocaleLowerCase("id-ID"))).size !==
        filledBarcodes.length
    ) {
      nextErrors.barcodes = "Barcode harus diisi, unik, dan maksimal 80 karakter.";
    }
    if (fields.hsCode && !/^\d{6,12}$/.test(fields.hsCode.trim())) {
      nextErrors.hsCode = "Kode HS harus 6 sampai 12 digit.";
    }
    if (!fields.optionName.trim() || fields.optionName.trim().length > 80) {
      nextErrors.optionName = "Nama opsi wajib diisi (maksimal 80 karakter).";
    }
    const variantLabels = fields.variants.map((variant) => variant.label.trim().toLocaleLowerCase("id-ID"));
    if (fields.variants.length > 100) {
      nextErrors.variants = "Maksimal 100 pilihan menu.";
    } else if (
      variantLabels.some((label) => !label || label.length > 80) ||
      new Set(variantLabels).size !== variantLabels.length
    ) {
      nextErrors.variants = "Nama pilihan harus unik dan maksimal 80 karakter.";
    } else if (variantPrices.some((variantPrice) => !Number.isSafeInteger(variantPrice) || variantPrice < 1)) {
      nextErrors.variants = "Harga setiap pilihan harus berupa rupiah bulat lebih dari 0.";
    }
    if (
      fields.originLocationId &&
      !locations.some((location) => location.id === fields.originLocationId)
    ) {
      nextErrors.originLocationId = "Pilih dapur asal yang tersedia.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const firstError = Object.keys(nextErrors)[0];
      const errorFocusIds: Record<string, string> = {
        description: "menu-field-description",
        unitPrice: "menu-field-unitPrice-quantity",
        dimensions: "menu-field-length",
        deliveryAreas: "menu-field-deliveryArea",
        barcodes: "menu-field-barcode",
        variants: fields.variants[0]
          ? `menu-variant-label-${fields.variants[0].id}`
          : "menu-field-optionName",
      };
      document.getElementById(
        errorFocusIds[firstError] ?? `menu-field-${firstError}`,
      )?.focus();
      return;
    }

    const defaultStock = Object.fromEntries(locations.map((location) => [location.id, 0]));
    const baseStockByLocation =
      fields.variants.length === 0 && existing?.variants.length
        ? fields.stockByLocation
        : existing?.stockByLocation ??
          (Object.keys(fields.stockByLocation).length ? fields.stockByLocation : defaultStock);
    const unitPrice = fields.unitPrice
      ? {
          quantity: Number(fields.unitPrice.quantity),
          unit: fields.unitPrice.unit,
          baseQuantity: Number(fields.unitPrice.baseQuantity),
          baseUnit: fields.unitPrice.baseUnit,
        }
      : undefined;
    const dimensions = fields.physical
      ? dimensionValues.every(Boolean)
        ? {
          length: Number(fields.dimensions.length),
          width: Number(fields.dimensions.width),
          height: Number(fields.dimensions.height),
        }
        : undefined
      : existing?.dimensions;
    const primaryLocationId =
      locations.find((location) => location.isPrimary)?.id ?? locations[0]?.id ?? "";
    const values = {
      name: fields.name.trim(),
      description: fields.description.trim(),
      categoryId: fields.categoryId,
      service: fields.service,
      price: fields.variants.length ? Math.min(...variantPrices) : price,
      portionLabel: fields.portionLabel.trim(),
      status: fields.status,
      collections: [...fields.collections],
      tags: [...fields.tags],
      ...(compareAtPrice === undefined ? {} : { compareAtPrice }),
      ...(costPerItem === undefined ? {} : { costPerItem }),
      ...(unitPrice === undefined ? {} : { unitPrice }),
      taxable: fields.taxable,
      inventoryTracked: fields.inventoryTracked,
      continueSellingWhenOutOfStock: fields.continueSellingWhenOutOfStock,
      sku: fields.sku.trim(),
      barcodes: fields.barcodes
        .filter((barcode) => barcode.value.trim())
        .map((barcode) => ({ ...barcode, value: barcode.value.trim() })),
      barcode: fields.barcodes.find((barcode) => barcode.value.trim())?.value.trim() ?? "",
      barcodeType: fields.barcodes.find((barcode) => barcode.value.trim())?.type ?? "Kustom",
      physical: fields.physical,
      weight,
      weightUnit: fields.weightUnit,
      dimensionsUnit: fields.dimensionsUnit,
      ...(dimensions === undefined ? {} : { dimensions }),
      packageName: fields.packageName.trim(),
      deliveryAreas: fields.deliveryAreas.map((area) => area.trim()),
      originLocationId: fields.originLocationId || primaryLocationId,
      hsCode: fields.hsCode.trim(),
      optionName: fields.optionName.trim(),
      variants: fields.variants.map((variant, index) => ({
        id: variant.id,
        label: variant.label.trim(),
        price: Number(variant.price),
        stockByLocation:
          existing?.variants.find((current) => current.id === variant.id)?.stockByLocation ??
          (existing && existing.variants.length === 0 && index === 0
            ? existing.stockByLocation
            : variant.stockByLocation ?? defaultStock),
      })),
      ...(fields.photos[0]
        ? {
            imageDataUrl: fields.photos[0].src,
            imageName: fields.photos[0].name,
            imageAlt: fields.photos[0].alt,
            extraImages: fields.photos.slice(1),
          }
        : {}),
      stockByLocation: baseStockByLocation,
    };

    const savedFields = fieldsFromMenu({ ...values, id: existing?.id ?? "pending" });

    setSaving(true);
    try {
      await new Promise<void>((resolve) => {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => resolve());
        });
      });
      if (activeMenuId) {
        if (!updateMenu(activeMenuId, values, pendingStockAdjustments)) return;
        setFields(savedFields);
        setSavedFields(savedFields);
        setPendingStockAdjustments([]);
        setCompareAtPriceOpen(false);
        setCostPerItemOpen(false);
        setUnitPriceOpen(false);
        setUnitPriceDraft(null);
        setSkuOpen(false);
        setBarcodeOpen(false);
      } else {
        const saved = addMenu(values, pendingStockAdjustments);
        const createdFields = fieldsFromMenu(saved);
        setCreatedMenu(saved);
        setFields(createdFields);
        setSavedFields(createdFields);
        setPendingStockAdjustments([]);
        setCompareAtPriceOpen(false);
        setCostPerItemOpen(false);
        setUnitPriceOpen(false);
        setUnitPriceDraft(null);
        setSkuOpen(false);
        setBarcodeOpen(false);
        setFieldsMenuId(saved.id);
        router.replace(`/dashboard/menu/${saved.id}`);
      }
      setSaveFeedback(true);
    } finally {
      setSaving(false);
    }
  }

  function navigasiKe(href: string) {
    if (dirty) {
      setSaveBarShakeKey((key) => key + 1);
      return;
    }
    router.push(href);
  }

  function kembali() {
    navigasiKe("/dashboard/menu");
  }

  function buangPerubahan() {
    setFields(existing ? fieldsFromMenu(existing) : initialFields);
    setErrors({});
    setImageError("");
    setEditorRevision((revision) => revision + 1);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  if (!ready) {
    return (
      <p className="px-5 py-10 text-center text-sm text-muted" role="status">
        Memuat menu…
      </p>
    );
  }

  if (activeMenuId && !existing) {
    return (
      <div className="px-5 py-10 sm:px-8">
        <h1 className="text-xl font-semibold text-ink">Menu tidak ditemukan</h1>
        <p className="mt-2 text-sm text-muted">
          Menu ini mungkin sudah dihapus dari penyimpanan browser.
        </p>
        <Link
          className="mt-4 inline-flex text-sm font-medium text-accent underline"
          href="/dashboard/menu"
        >
          Kembali ke Menu dan Porsi
        </Link>
      </div>
    );
  }

  if (activeMenuId && fieldsMenuId !== activeMenuId) {
    return (
      <p className="px-5 py-10 text-center text-sm text-muted" role="status">
        Memuat menu…
      </p>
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
          <div
            className={`flex w-max max-w-full items-center gap-1.5 rounded-full bg-[#101010] p-1 pl-3 text-white shadow-[0_12px_28px_rgba(0,0,0,0.24)] ${
              saveBarShakeKey ? "menu-savebar-shake" : ""
            }`}
            key={saveBarShakeKey}
          >
            <span className="min-w-0 truncate text-[13px] font-medium">
              Perubahan yang belum disimpan
            </span>
            <div className="flex shrink-0 items-center gap-1">
              <button
                className="inline-flex h-7 shrink-0 items-center rounded-full bg-[#303030] px-3 text-[13px] font-medium text-white transition-colors duration-100 hover:bg-[#3a3a3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-70"
                disabled={saving}
                onClick={buangPerubahan}
                type="button"
              >
              Buang
            </button>
              <button
                aria-busy={saving}
                aria-label={saving ? "Menyimpan" : "Simpan"}
                className="inline-flex h-7 min-w-[64px] shrink-0 items-center justify-center rounded-full bg-white px-3 text-[13px] font-medium text-[#101010] transition-colors duration-100 hover:bg-[#e5e5e5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait"
                disabled={saving}
                form="menu-form"
                type="submit"
              >
                {saving ? (
                  <HugeiconsIcon
                    aria-hidden="true"
                    className="size-4 animate-spin"
                    color="currentColor"
                    icon={Loading03Icon}
                    size={16}
                    strokeWidth={1.5}
                  />
                ) : (
                  "Simpan"
                )}
              </button>
            </div>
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
        <button
          aria-label="Kembali ke Menu"
          className="group/back relative grid size-7 shrink-0 place-items-center rounded-full bg-white text-[#101010] shadow-[0_0_0_1px_rgba(0,0,0,0.07),0_2px_20px_rgba(0,0,0,0.03),0_5px_20px_rgba(0,0,0,0.03),0_8px_60px_rgba(0,0,0,0.03)] transition-[background-color,box-shadow] duration-0 ease-[cubic-bezier(0.2,0.8,0,1)] hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
          data-slot="menu-back"
          onClick={kembali}
          type="button"
        >
          <HugeiconsIcon
            aria-hidden="true"
            className="size-5"
            color="currentColor"
            icon={ArrowLeft01Icon}
            size={20}
            strokeWidth={1.5}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-[calc(100%+2px)] left-1/2 z-50 flex h-7 min-w-10 -translate-x-1/2 items-center justify-center rounded-lg bg-[#101010] px-2 text-xs font-medium leading-4 text-white opacity-0 shadow-md transition-opacity duration-75 group-hover/back:opacity-100 motion-reduce:transition-none"
          >
            Menu
          </span>
        </button>
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-sm">
          <Link
            className="inline-flex h-7 items-center gap-1 rounded-full px-1 text-sm leading-5 text-[#4a4a4a] no-underline transition-colors duration-100 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
            href="/dashboard/menu"
          >
            <span className="relative grid size-4 shrink-0 place-items-center">
              <HugeiconsIcon
                aria-hidden="true"
                color="currentColor"
                icon={RiceBowl01Icon}
                size={16}
                strokeWidth={1.5}
              />
            </span>
            <span>Menu</span>
          </Link>
          <span aria-hidden="true" className="text-[#4a4a4a]">/</span>
          <h1 className="truncate text-sm leading-5 font-medium text-ink">
            {existing?.name ?? "Tambah menu"}
          </h1>
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <AnimateDropdownMenu.Root
            onOpenChange={(open) => {
              setMoreActionsOpen(open);
              if (open) setShowActionsTooltip(false);
            }}
            open={moreActionsOpen}
          >
            <AnimateDropdownMenu.Trigger asChild>
              <button
                aria-label="Tindakan lainnya"
                className="relative grid size-8 shrink-0 place-items-center rounded-full border border-line bg-white text-[#4a4a4a] shadow-sm transition-colors duration-100 hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                data-slot="dropdown-menu-trigger"
                onPointerDown={() => setShowActionsTooltip(false)}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse" || event.pointerType === "pen") {
                    setShowActionsTooltip(true);
                  }
                }}
                onPointerLeave={() => setShowActionsTooltip(false)}
                type="button"
              >
                <HugeiconsIcon
                  aria-hidden="true"
                  className="size-4"
                  color="currentColor"
                  icon={MoreHorizontalIcon}
                  size={16}
                  strokeWidth={1.5}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[calc(100%+4px)] left-1/2 z-50 flex h-7 min-w-10 w-max -translate-x-1/2 items-center justify-center whitespace-nowrap rounded-lg bg-[#101010] px-2 text-xs font-medium leading-4 text-white opacity-0 shadow-md transition-opacity duration-100 data-[tooltip-open=true]:opacity-100 motion-reduce:transition-none"
                  data-tooltip-open={showActionsTooltip && !moreActionsOpen}
                >
                  Tindakan lainnya
                </span>
              </button>
            </AnimateDropdownMenu.Trigger>
            <AnimateDropdownMenu.Portal>
              <AnimateDropdownMenu.Content
                align="end"
                className="z-50 w-48 rounded-xl border border-[#e5e5e5] bg-white p-1 text-ink shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                sideOffset={4}
              >
              <AnimateDropdownMenu.Item className="flex h-8 w-full cursor-default items-center gap-2.5 rounded-lg px-2 text-[13px] text-[#202223] outline-none data-[highlighted]:bg-[#f2f2f2]">
                <HugeiconsIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted"
                  color="currentColor"
                  icon={Copy01Icon}
                  size={16}
                  strokeWidth={1.5}
                />
                Duplikat menu
              </AnimateDropdownMenu.Item>
              <AnimateDropdownMenu.Item className="flex h-8 w-full cursor-default items-center gap-2.5 rounded-lg px-2 text-[13px] text-[#202223] outline-none data-[highlighted]:bg-[#f2f2f2]">
                <HugeiconsIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted"
                  color="currentColor"
                  icon={Clock01Icon}
                  size={16}
                  strokeWidth={1.5}
                />
                Lihat aktivitas
              </AnimateDropdownMenu.Item>
              <AnimateDropdownMenu.Item className="flex h-8 w-full cursor-default items-center gap-2.5 rounded-lg px-2 text-[13px] text-[#202223] outline-none data-[highlighted]:bg-[#f2f2f2]">
                <HugeiconsIcon
                  aria-hidden="true"
                  className="size-4 shrink-0 text-muted"
                  color="currentColor"
                  icon={ArchiveIcon}
                  size={16}
                  strokeWidth={1.5}
                />
                Arsipkan menu
              </AnimateDropdownMenu.Item>
              <AnimateDropdownMenu.Item className="flex h-8 w-full cursor-default items-center gap-2.5 rounded-lg px-2 text-[13px] text-[#d92d20] outline-none data-[highlighted]:bg-[#fff1f0]">
                <HugeiconsIcon
                  aria-hidden="true"
                  className="size-4 shrink-0"
                  color="currentColor"
                  icon={Delete01Icon}
                  size={16}
                  strokeWidth={1.5}
                />
                Hapus menu
              </AnimateDropdownMenu.Item>
              </AnimateDropdownMenu.Content>
            </AnimateDropdownMenu.Portal>
          </AnimateDropdownMenu.Root>
          <div className="flex h-8 items-center overflow-hidden rounded-full border border-line bg-white shadow-sm">
            <button
              aria-label="Menu sebelumnya"
              className="grid size-8 cursor-pointer place-items-center text-[#4a4a4a] hover:bg-[#f5f5f5] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent disabled:cursor-default disabled:opacity-40"
              disabled={!previousMenuId}
              onClick={() => {
                if (previousMenuId) navigasiKe(`/dashboard/menu/${previousMenuId}`);
              }}
              type="button"
            >
              <HugeiconsIcon
                aria-hidden="true"
                className="size-4"
                color="currentColor"
                icon={ChevronUpIcon}
                size={16}
                strokeWidth={1.5}
              />
            </button>
            <button
              aria-label="Menu berikutnya"
              className="grid size-8 cursor-pointer place-items-center text-[#4a4a4a] hover:bg-[#f5f5f5] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent disabled:cursor-default disabled:opacity-40"
              disabled={!nextMenuId}
              onClick={() => {
                if (nextMenuId) navigasiKe(`/dashboard/menu/${nextMenuId}`);
              }}
              type="button"
            >
              <HugeiconsIcon
                aria-hidden="true"
                className="size-4"
                color="currentColor"
                icon={ChevronDownIcon}
                size={16}
                strokeWidth={1.5}
              />
            </button>
          </div>
        </div>
      </header>
      </div>
      {storageWarning ? (
        <div className="mx-auto mt-4 w-full max-w-[1320px] px-5 sm:px-6">
          <p
            className="rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]"
            role="alert"
          >
            {storageWarning}
          </p>
        </div>
      ) : null}

      <form
        className="mx-auto mt-5 grid w-full max-w-[1320px] grid-cols-1 gap-4 px-5 sm:px-6 xl:grid-cols-[minmax(0,820px)_300px] xl:justify-center xl:gap-12"
        id="menu-form"
        noValidate
        onSubmit={submit}
      >
        <div className="grid grid-cols-1 content-start gap-4">
          <section
            className={`rounded-[20px] pb-2 ${dragging ? "outline-2 outline-offset-4 outline-accent outline-dashed" : ""}`}
            onDragLeave={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
            }}
            onDragOver={(event) => {
              if (!event.dataTransfer.types.includes("Files")) return;
              event.preventDefault();
              setDragging(true);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              pilihFoto(Array.from(event.dataTransfer.files));
            }}
          >
            {fields.photos.length || photoBusy ? (
              <MenuPhotos
                busy={photoBusy}
                onAdd={() => fileInputRef.current?.click()}
                onChange={(photos) => update("photos", photos)}
                photos={fields.photos}
              />
            ) : (
              <button
                aria-label="Unggah gambar, video, atau model 3D"
                className="group/media-upload relative mt-3 flex h-[148px] w-full flex-col items-center overflow-hidden rounded-[20px] border border-[#e8e8e8] bg-[#f7f7f7] shadow-[0_2px_12px_rgba(0,0,0,0.03)] transition-[background-color,scale] duration-[150ms,350ms] ease-[cubic-bezier(0,0,0.58,1)] hover:scale-[1.015] hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:scale-100 motion-reduce:transition-none"
                data-slot="menu-media-upload"
                onClick={() => fileInputRef.current?.click()}
                type="button"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-black/[0.03]"
                />
                <span className="relative h-[95px] w-full">
                  <span className="absolute top-8 left-1/2 flex w-max -translate-x-1/2 items-center gap-1 sm:gap-1.5">
                    <span className="flex items-center gap-3 sm:gap-6">
                      {menuMediaDecorations.slice(0, 2).map((decoration) => (
                        <Image
                          alt=""
                          className={`${decoration.size} ${decoration.hoverShift} object-contain group-hover/media-upload:-translate-y-[3px]`}
                          data-slot="menu-media-decoration"
                          height={384}
                          key={decoration.src}
                          src={decoration.src}
                          width={384}
                        />
                      ))}
                    </span>
                    <span className="relative z-10 grid h-11 w-16 place-items-center sm:h-[52px] sm:w-[76px]">
                      <span
                        className="absolute inset-0 scale-x-[0.71] scale-y-[0.73] rounded-full bg-[#f7f7f7] transition-[background-color,scale] duration-[150ms,350ms] ease-out group-hover/media-upload:scale-100 group-hover/media-upload:bg-[#f2f2f2] motion-reduce:transition-none"
                        data-slot="menu-media-add-shape"
                      >
                        <svg
                          aria-hidden="true"
                          className="size-full"
                          data-slot="menu-media-add-outline"
                          preserveAspectRatio="none"
                          viewBox="0 0 76 52"
                        >
                          <rect
                            fill="none"
                            height="51"
                            rx="25.5"
                            stroke="#c0c0c0"
                            strokeDasharray="3 3"
                            strokeWidth="1"
                            width="75"
                            x="0.5"
                            y="0.5"
                          />
                        </svg>
                      </span>
                      <HugeiconsIcon
                        aria-hidden="true"
                        className="size-4 scale-[0.67] transition-[scale] duration-[350ms] ease-out group-hover/media-upload:scale-100 motion-reduce:transition-none sm:size-6"
                        data-slot="menu-media-add-icon"
                        color="currentColor"
                        icon={Add01Icon}
                        size={24}
                        strokeWidth={1.5}
                      />
                    </span>
                    <span className="flex items-center gap-3 sm:gap-6">
                      {menuMediaDecorations.slice(2).map((decoration) => (
                        <Image
                          alt=""
                          className={`${decoration.size} ${decoration.hoverShift} object-contain group-hover/media-upload:-translate-y-[3px]`}
                          data-slot="menu-media-decoration"
                          height={384}
                          key={decoration.src}
                          src={decoration.src}
                          width={384}
                        />
                      ))}
                    </span>
                  </span>
                </span>
                <span className="relative text-[13px] leading-5 text-[#606060]">
                  Unggah gambar, video, atau model 3D
                </span>
              </button>
            )}
            <input
              accept="image/png,image/jpeg,image/webp"
              multiple
              aria-label="Foto menu"
              className="sr-only"
              onChange={(event) => pilihFoto(Array.from(event.target.files ?? []))}
              ref={fileInputRef}
              tabIndex={-1}
              type="file"
            />
            {imageError ? (
              <p className="mt-2 text-xs text-[#a33535]" role="alert">
                {imageError}
              </p>
            ) : null}
          </section>

          <div>
            <label
              className="block text-[13px] leading-5 font-medium text-[#606060]"
              htmlFor="menu-field-name"
            >
              Nama menu
            </label>
            <input
              aria-describedby={errors.name ? "menu-name-error" : undefined}
              aria-invalid={Boolean(errors.name)}
              autoComplete="off"
              className="h-8 w-[calc(100%_+_16px)] -mx-2 rounded-xl border-0 bg-transparent px-2 py-0 text-2xl leading-8 font-medium text-[#101010] outline-none placeholder:text-[#606060] placeholder:opacity-100 transition-[background-color] duration-150 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:bg-[#f2f2f2] focus:bg-white focus:shadow-[0_2px_3px_-1px_rgba(0,0,0,0.04),0_3px_4px_-1.5px_rgba(0,0,0,0.04),0_4px_5px_-2px_rgba(0,0,0,0.04),0_0_0_1px_rgb(80_131_240),0_0_0_3px_rgba(53,115,246,0.06),0_4px_20px_2px_rgba(53,115,246,0.06),inset_0_0_8px_1px_rgba(53,115,246,0.05)]"
              id="menu-field-name"
              maxLength={120}
              onChange={(event) => update("name", event.target.value)}
              placeholder="Tambahkan nama menu"
              required
              value={fields.name}
            />
            {errors.name ? (
              <p className="mt-1 text-xs text-[#a33535]" id="menu-name-error">
                {errors.name}
              </p>
            ) : null}
          </div>
          <section className="pb-5">
            <label className="sr-only" htmlFor="menu-field-description">Deskripsi menu</label>
            <MenuDescriptionEditor
              key={`${menuId ?? "new"}-${editorRevision}`}
              onChange={(value) => update("description", value)}
              value={fields.description}
            />
            {errors.description ? (
              <p className="mt-1 text-xs text-[#a33535]" id="menu-description-error">
                {errors.description}
              </p>
            ) : null}
          </section>

          <div className="rounded-[24px] bg-[#f5f5f5] px-0.5 py-1">
            <div className="px-4 py-3">
              <AnimatePopover.Root
                open={optionCreateOpen}
                onOpenChange={(open) => {
                  if (open) openOptionEditor();
                  else closeOptionEditor();
                }}
              >
                <AnimatePopover.Trigger asChild>
                  <button
                    aria-expanded={optionCreateOpen}
                    className="inline-flex h-7 cursor-pointer items-center gap-2 rounded-full px-3 text-[13px] leading-none text-[#555] transition-colors hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={fields.variants.length >= 100}
                    type="button"
                  >
                    <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={14} strokeWidth={1.5} />
                    {fields.variants.length
                      ? `Tambah nilai · ${fields.optionName}`
                      : "Tambahkan opsi seperti ukuran dan warna"}
                  </button>
                </AnimatePopover.Trigger>
                <AnimatePopover.Portal>
                  <AnimatePopover.Content
                    align="start"
                    className="z-30 w-[min(380px,calc(100vw-2rem))] rounded-2xl border border-[#dedede] bg-white p-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                    side="bottom"
                    sideOffset={4}
                  >
                    {optionDraftStep === "name" ? (
                      <div>
                        <label className="block text-xs text-muted" htmlFor="menu-option-name-draft">
                          Cari atau tambahkan opsi
                          <input
                            autoFocus
                            className="mt-1 h-8 w-full rounded-[10px] border border-line px-2.5 text-sm text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                            id="menu-option-name-draft"
                            maxLength={80}
                            onChange={(event) => setOptionDraftName(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter" && optionDraftName.trim()) {
                                event.preventDefault();
                                setOptionDraftStep("values");
                                setOptionDraftError("");
                              }
                            }}
                            placeholder="Contoh: Jumlah porsi"
                            value={optionDraftName}
                          />
                        </label>
                        <div className="mt-3 flex justify-end gap-2">
                          <button
                            className="h-7 cursor-pointer rounded-full border border-line px-3 text-xs leading-none text-ink hover:bg-[#f4f4f4]"
                            onClick={closeOptionEditor}
                            type="button"
                          >
                            Batal
                          </button>
                          <button
                            className="h-7 cursor-pointer rounded-full bg-[#111] px-3 text-xs leading-none text-white hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={!optionDraftName.trim()}
                            onClick={() => {
                              setOptionDraftStep("values");
                              setOptionDraftError("");
                            }}
                            type="button"
                          >
                            Buat opsi
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <label className="block text-xs text-muted" htmlFor="menu-option-name-draft">
                          Nama opsi
                          <input
                            className="mt-1 h-8 w-full rounded-[10px] border border-line px-2.5 text-sm text-ink outline-none read-only:bg-[#f5f5f5] focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                            id="menu-option-name-draft"
                            maxLength={80}
                            onChange={(event) => setOptionDraftName(event.target.value)}
                            readOnly={fields.variants.length > 0}
                            value={optionDraftName}
                          />
                        </label>
                        <label className="mt-3 block text-xs text-muted" htmlFor="menu-option-value-draft">
                          Nilai opsi
                        </label>
                        <div className="mt-1 flex gap-2">
                          <input
                            className="h-8 min-w-0 flex-1 rounded-[10px] border border-line px-2.5 text-sm text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                            id="menu-option-value-draft"
                            maxLength={80}
                            onChange={(event) => setOptionDraftValue(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                addOptionDraftValue();
                              }
                            }}
                            placeholder="Contoh: 5 porsi"
                            value={optionDraftValue}
                          />
                          <button
                            className="h-7 cursor-pointer self-center rounded-full border border-line px-3 text-xs leading-none text-ink hover:bg-[#f4f4f4] disabled:cursor-not-allowed disabled:opacity-50"
                            disabled={!optionDraftValue.trim() || fields.variants.length + optionDraftValues.length >= 100}
                            onClick={addOptionDraftValue}
                            type="button"
                          >
                            Tambah
                          </button>
                        </div>
                        {optionDraftValues.length ? (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {optionDraftValues.map((value) => (
                              <span className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#f0f1f0] pl-2 text-xs text-ink" key={value}>
                                {value}
                                <button
                                  aria-label={`Hapus nilai ${value}`}
                                  className="grid size-6 cursor-pointer place-items-center rounded-md text-muted hover:bg-white/70 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                                  onClick={() => {
                                    setOptionDraftValues((current) => current.filter((item) => item !== value));
                                    setOptionDraftError("");
                                  }}
                                  type="button"
                                >
                                  <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Cancel01Icon} size={12} strokeWidth={1.5} />
                                </button>
                              </span>
                            ))}
                          </div>
                        ) : null}
                        {optionDraftError ? <p className="mt-2 text-xs text-[#a33535]" role="alert">{optionDraftError}</p> : null}
                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2">
                          {fields.variants.length === 0 ? (
                            <button
                              className="h-7 cursor-pointer rounded-full px-2 text-xs leading-none text-muted hover:bg-[#f4f4f4] hover:text-ink"
                              onClick={() => {
                                setOptionDraftStep("name");
                                setOptionDraftError("");
                              }}
                              type="button"
                            >
                              Kembali
                            </button>
                          ) : <span />}
                          <div className="flex gap-2">
                            <button
                              className="h-7 cursor-pointer rounded-full border border-line px-3 text-xs leading-none text-ink hover:bg-[#f4f4f4]"
                              onClick={closeOptionEditor}
                              type="button"
                            >
                              Batal
                            </button>
                            <button
                              className="h-7 cursor-pointer rounded-full bg-[#111] px-3 text-xs leading-none text-white hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
                              disabled={!optionDraftName.trim() || !optionDraftValues.length}
                              onClick={saveOptionDraft}
                              type="button"
                            >
                              Simpan opsi
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </AnimatePopover.Content>
                </AnimatePopover.Portal>
              </AnimatePopover.Root>
            </div>
            <section className="rounded-[20px] border border-line bg-white shadow-[0_2px_12px_rgba(0,0,0,0.04)]">
            <div className="p-4">
              <h2 className="text-sm font-semibold text-ink">Harga</h2>
              <div className="mt-3 max-w-[31rem]">
                {fields.variants.length === 0 ? (
                  <div>
                    <label className="sr-only" htmlFor="menu-field-price">
                      Harga wajib dalam rupiah
                    </label>
                    <div className="relative mt-1.5">
                      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted">Rp</span>
                      <input
                        aria-describedby={errors.price ? "menu-price-error" : undefined}
                        aria-invalid={Boolean(errors.price)}
                        className="h-8 w-full rounded-[10px] border border-line bg-white py-0 pr-3 pl-9 text-sm text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                        id="menu-field-price"
                        inputMode="numeric"
                        onChange={(event) => update("price", parseMoneyInput(event.target.value))}
                        required
                        type="text"
                        value={formatMoneyInput(fields.price)}
                      />
                    </div>
                    {errors.price ? <p className="mt-1 text-xs text-[#a33535]" id="menu-price-error">{errors.price}</p> : null}
                  </div>
                ) : (
                  <p className="text-xs leading-4 text-muted">
                    Harga ditetapkan per pilihan menu di bawah.
                  </p>
                )}
              </div>

              <div className="relative mt-3 flex flex-wrap items-center gap-2">
                {compareAtPriceOpen ? (
                  <div className="inline-flex h-[28px] min-h-[28px] max-h-[28px] max-w-full items-center gap-1.5 rounded-full border border-[#c9cdd0] bg-white px-2.5 text-xs leading-none text-ink focus-within:border-[#767d76] focus-within:ring-2 focus-within:ring-accent/20">
                    <label className="sr-only" htmlFor="menu-field-compareAtPrice">Harga banding</label>
                    <span>Harga banding</span>
                    <span aria-hidden="true" className="text-muted">Rp</span>
                    <input
                      aria-describedby={errors.compareAtPrice ? "menu-compare-error" : undefined}
                      aria-invalid={Boolean(errors.compareAtPrice)}
                      className="h-6 min-w-[2ch] max-w-[12ch] border-0 bg-transparent p-0 text-right text-xs tabular-nums text-ink outline-none focus:outline-none focus-visible:ring-0 max-md:text-base"
                      autoFocus
                      id="menu-field-compareAtPrice"
                      inputMode="numeric"
                      min="1"
                      onBlur={() => setCompareAtPriceOpen(false)}
                      onChange={(event) => update("compareAtPrice", parseMoneyInput(event.target.value))}
                      placeholder="0"
                      step="1"
                      style={{
                        width: `${Math.min(12, Math.max(2, formatMoneyInput(fields.compareAtPrice).length))}ch`,
                      }}
                      type="text"
                      value={formatMoneyInput(fields.compareAtPrice)}
                    />
                    {errors.compareAtPrice ? <span className="ml-1 text-[11px] text-[#a33535]" id="menu-compare-error">{errors.compareAtPrice}</span> : null}
                  </div>
                ) : fields.compareAtPrice ? (
                  <button
                    aria-label={`Ubah harga banding, ${formatMoneyInput(fields.compareAtPrice)} rupiah`}
                    className="inline-flex h-[28px] min-h-[28px] max-h-[28px] cursor-pointer items-center gap-2 rounded-full bg-[#f0f0f0] px-2.5 text-xs leading-none text-[#555] transition-colors hover:bg-[#e8e8e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    onClick={() => setCompareAtPriceOpen(true)}
                    type="button"
                  >
                    <span>Harga banding</span>
                    <span className="rounded-full bg-white px-2 py-0.5 tabular-nums text-ink">
                      Rp {formatMoneyInput(fields.compareAtPrice)}
                    </span>
                  </button>
                ) : (
                  <button
                    className="inline-flex h-[28px] min-h-[28px] max-h-[28px] cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-[#d5d5d5] bg-white px-3 text-xs leading-none text-[#5c5c5c] transition-colors hover:border-[#b8b8b8] hover:bg-[#f4f4f4] active:bg-[#e9e9e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    onClick={() => setCompareAtPriceOpen(true)}
                    type="button"
                  >
                    <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={14} strokeWidth={1.5} />
                    Harga banding
                  </button>
                )}

                {costPerItemOpen ? (
                  <div className="inline-flex h-[28px] min-h-[28px] max-h-[28px] max-w-full items-center gap-1.5 rounded-full border border-[#c9cdd0] bg-white px-2.5 text-xs leading-none text-ink focus-within:border-[#767d76] focus-within:ring-2 focus-within:ring-accent/20">
                    <label className="sr-only" htmlFor="menu-field-costPerItem">Biaya per item</label>
                    <span>Biaya per item</span>
                    <span aria-hidden="true" className="text-muted">Rp</span>
                    <input
                      aria-describedby={errors.costPerItem ? "menu-cost-error" : undefined}
                      aria-invalid={Boolean(errors.costPerItem)}
                      className="h-6 min-w-[2ch] max-w-[12ch] border-0 bg-transparent p-0 text-right text-xs tabular-nums text-ink outline-none focus:outline-none focus-visible:ring-0 max-md:text-base"
                      autoFocus
                      id="menu-field-costPerItem"
                      inputMode="numeric"
                      min="0"
                      onBlur={() => setCostPerItemOpen(false)}
                      onChange={(event) => update("costPerItem", parseMoneyInput(event.target.value))}
                      placeholder="0"
                      step="1"
                      style={{
                        width: `${Math.min(12, Math.max(2, formatMoneyInput(fields.costPerItem).length))}ch`,
                      }}
                      type="text"
                      value={formatMoneyInput(fields.costPerItem)}
                    />
                    {errors.costPerItem ? <span className="ml-1 text-[11px] text-[#a33535]" id="menu-cost-error">{errors.costPerItem}</span> : null}
                  </div>
                ) : fields.costPerItem ? (
                  <button
                    aria-label={`Ubah biaya per item, ${formatMoneyInput(fields.costPerItem)} rupiah`}
                    className="inline-flex h-[28px] min-h-[28px] max-h-[28px] cursor-pointer items-center gap-2 rounded-full bg-[#f0f0f0] px-2.5 text-xs leading-none text-[#555] transition-colors hover:bg-[#e8e8e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    onClick={() => setCostPerItemOpen(true)}
                    type="button"
                  >
                    <span>Biaya per item</span>
                    <span className="rounded-full bg-white px-2 py-0.5 tabular-nums text-ink">
                      Rp {formatMoneyInput(fields.costPerItem)}
                    </span>
                  </button>
                ) : (
                  <button
                    className="inline-flex h-[28px] min-h-[28px] max-h-[28px] cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-[#d5d5d5] bg-white px-3 text-xs leading-none text-[#5c5c5c] transition-colors hover:border-[#b8b8b8] hover:bg-[#f4f4f4] active:bg-[#e9e9e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    onClick={() => setCostPerItemOpen(true)}
                    type="button"
                  >
                    <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={14} strokeWidth={1.5} />
                    Biaya per item
                  </button>
                )}

                <AnimatePopover.Root
                  open={unitPriceOpen}
                  onOpenChange={(open) => {
                    if (open) {
                      setUnitPriceDraft(
                        fields.unitPrice
                          ? { ...fields.unitPrice }
                          : {
                              quantity: "0",
                              unit: "porsi",
                              baseQuantity: "1",
                              baseUnit: "porsi",
                            },
                      );
                    }
                    setUnitPriceOpen(open);
                  }}
                >
                  <AnimatePopover.Trigger asChild>
                  <button
                    aria-expanded={unitPriceOpen}
                    className={`inline-flex h-[28px] min-h-[28px] max-h-[28px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                      fields.unitPrice
                        ? "border-[#c9cdd0] bg-white text-ink hover:bg-[#f4f4f4]"
                        : "border-dashed border-[#d5d5d5] bg-white text-[#5c5c5c] hover:border-[#b8b8b8] hover:bg-[#f4f4f4]"
                    }`}
                    type="button"
                  >
                    {!fields.unitPrice ? <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={14} strokeWidth={1.5} /> : null}
                    Harga satuan
                  </button>
                  </AnimatePopover.Trigger>
                  <AnimatePopover.Portal>
                    <AnimatePopover.Content
                      align="start"
                      className="z-30 w-[min(300px,calc(100vw-2rem))] rounded-2xl border border-[#dedede] bg-white p-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.14)]"
                      side="bottom"
                      sideOffset={6}
                    >
                      {unitPriceDraft ? (
                        <div role="group" aria-label="Pengaturan harga satuan">
                      <label className="block text-xs font-medium text-ink" htmlFor="menu-field-unitPrice-quantity">
                        Jumlah total
                      </label>
                      <div className="mt-1 flex h-8 overflow-hidden rounded-[10px] border border-line focus-within:border-[#767d76] focus-within:ring-2 focus-within:ring-accent/20">
                        <input
                          aria-describedby={errors.unitPrice ? "menu-unit-price-error" : undefined}
                          aria-invalid={Boolean(errors.unitPrice)}
                          className="min-w-0 flex-1 bg-transparent px-2.5 text-sm text-ink outline-none max-md:text-base"
                          id="menu-field-unitPrice-quantity"
                          inputMode="decimal"
                          min="0.01"
                          onChange={(event) => setUnitPriceDraft({ ...unitPriceDraft, quantity: event.target.value })}
                          step="any"
                          type="number"
                          value={unitPriceDraft.quantity}
                        />
                          <DashboardSelect
                            appearance="inline-measurement"
                            className="w-[4.5rem] shrink-0"
                            height={32}
                          id="menu-unit-price-unit"
                          label="Satuan jumlah total"
                          onChange={(unit) => setUnitPriceDraft({ ...unitPriceDraft, unit: unit as MenuUnit })}
                          options={["mg", "g", "kg", "ml", "cl", "L", "m³", "mm", "cm", "m", "m²", "item", "porsi", "hari"]}
                          value={unitPriceDraft.unit}
                        />
                      </div>
                      <label className="mt-2 block text-xs font-medium text-ink" htmlFor="menu-field-unitPrice-baseQuantity">
                        Ukuran dasar
                      </label>
                      <div className="mt-1 flex h-8 overflow-hidden rounded-[10px] border border-line focus-within:border-[#767d76] focus-within:ring-2 focus-within:ring-accent/20">
                        <input
                          aria-describedby={errors.unitPrice ? "menu-unit-price-error" : undefined}
                          aria-invalid={Boolean(errors.unitPrice)}
                          className="min-w-0 flex-1 bg-transparent px-2.5 text-sm text-ink outline-none max-md:text-base"
                          id="menu-field-unitPrice-baseQuantity"
                          inputMode="decimal"
                          min="0.01"
                          onChange={(event) => setUnitPriceDraft({ ...unitPriceDraft, baseQuantity: event.target.value })}
                          step="any"
                          type="number"
                          value={unitPriceDraft.baseQuantity}
                        />
                        <DashboardSelect
                          className="w-[4.5rem] shrink-0"
                          height={32}
                          id="menu-unit-price-base-unit"
                          label="Satuan ukuran dasar"
                          onChange={(unit) => setUnitPriceDraft({ ...unitPriceDraft, baseUnit: unit as MenuUnit })}
                          options={["mg", "g", "kg", "ml", "cl", "L", "m³", "mm", "cm", "m", "m²", "item", "porsi", "hari"]}
                          value={unitPriceDraft.baseUnit}
                        />
                      </div>
                      {errors.unitPrice ? <p className="mt-2 text-xs text-[#a33535]" id="menu-unit-price-error" role="alert">{errors.unitPrice}</p> : null}
                      {unitPriceAmount !== null ? (
                        <p className="mt-2 text-xs text-muted">
                          {formatRupiah(unitPriceAmount)} per {unitPriceDraft.baseQuantity} {unitPriceDraft.baseUnit}
                        </p>
                      ) : null}
                      <div className="mt-2 flex items-center justify-end gap-2 border-t border-line pt-2">
                        <button
                          aria-label="Hapus harga satuan"
                          className="grid size-7 cursor-pointer place-items-center rounded-lg text-muted hover:bg-[#f4f4f4] hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                          onClick={() => {
                            update("unitPrice", null);
                            setUnitPriceOpen(false);
                          }}
                          type="button"
                        >
                          <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Delete01Icon} size={14} strokeWidth={1.5} />
                        </button>
                        <button
                          aria-label="Simpan harga satuan"
                          className="grid size-7 cursor-pointer place-items-center rounded-full bg-[#dfe3e0] text-white transition-colors enabled:bg-[#111] enabled:hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                          disabled={unitPriceAmount === null}
                          onClick={() => {
                            if (!unitPriceDraft) return;
                            update("unitPrice", { ...unitPriceDraft });
                            setUnitPriceOpen(false);
                          }}
                          type="button"
                        >
                          <HugeiconsIcon aria-hidden="true" color="currentColor" icon={CheckIcon} size={16} strokeWidth={1.5} />
                        </button>
                      </div>
                        </div>
                      ) : null}
                    </AnimatePopover.Content>
                  </AnimatePopover.Portal>
                </AnimatePopover.Root>

                <label className="inline-flex h-[28px] min-h-[28px] max-h-[28px] cursor-pointer items-center gap-2 rounded-full bg-[#f0f0f0] px-3 text-xs leading-none text-[#555] transition-colors hover:bg-[#e8e8e8]">
                  <span>Kenakan pajak</span>
                  <span className="relative inline-flex h-5 w-9 shrink-0 items-center">
                    <input
                      checked={fields.taxable}
                      className="peer sr-only"
                      onChange={(event) => update("taxable", event.target.checked)}
                      role="switch"
                      type="checkbox"
                    />
                    <span className="absolute inset-0 rounded-full bg-[#b8b8b8] transition-colors peer-checked:bg-[#111] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent" />
                    <span className="pointer-events-none absolute left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-4" />
                  </span>
                </label>
              </div>
            </div>

            {fields.variants.length ? (
              <div className="border-t border-line p-4">
                <div className="mb-3 flex max-w-[31rem] items-end justify-between gap-3">
                  <label className="block min-w-0 flex-1 text-xs text-muted" htmlFor="menu-field-optionName">
                    Nama opsi
                    <input
                      aria-describedby={errors.optionName ? "menu-option-name-error" : undefined}
                      aria-invalid={Boolean(errors.optionName)}
                      className="mt-1 h-8 w-full rounded-[10px] border border-line bg-white px-3 text-sm text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                      id="menu-field-optionName"
                      maxLength={80}
                      onChange={(event) => update("optionName", event.target.value)}
                      value={fields.optionName}
                    />
                    {errors.optionName ? <span className="mt-1 block text-xs text-[#a33535]" id="menu-option-name-error">{errors.optionName}</span> : null}
                  </label>
                  <span className="pb-2 text-xs text-muted">{fields.variants.length} nilai</span>
                </div>
                <div className="max-w-[31rem] space-y-2">
                  {fields.variants.map((variant, index) => (
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_1.75rem] items-end gap-2" key={variant.id}>
                      <label className="min-w-0 text-xs text-muted" htmlFor={`menu-variant-label-${variant.id}`}>
                        Nilai {index + 1}
                        <input
                          aria-label={`${fields.optionName} ${index + 1}`}
                          className="mt-1 h-8 w-full rounded-[10px] border border-line bg-white px-2 text-sm text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                          id={`menu-variant-label-${variant.id}`}
                          maxLength={80}
                          onChange={(event) => update("variants", fields.variants.map((item) => item.id === variant.id ? { ...item, label: event.target.value } : item))}
                          placeholder="Contoh: 5 porsi"
                          value={variant.label}
                        />
                      </label>
                      <label className="min-w-0 text-xs text-muted" htmlFor={`menu-variant-price-${variant.id}`}>
                        Harga
                        <div className="relative mt-1">
                          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-2 flex items-center text-xs text-muted">Rp</span>
                          <input
                            aria-describedby={errors.variants ? "menu-variants-error" : undefined}
                            aria-invalid={Boolean(errors.variants)}
                            className="h-8 w-full rounded-[10px] border border-line bg-white py-0 pr-2 pl-8 text-sm text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                            id={`menu-variant-price-${variant.id}`}
                            inputMode="numeric"
                            onChange={(event) => update("variants", fields.variants.map((item) => item.id === variant.id ? { ...item, price: parseMoneyInput(event.target.value) } : item))}
                            type="text"
                            value={formatMoneyInput(variant.price)}
                          />
                        </div>
                      </label>
                      <button
                        aria-label={`Hapus pilihan ${variant.label || index + 1}`}
                        className="grid size-7 cursor-pointer place-items-center rounded-full text-muted hover:bg-[#f0f1f0] hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                        onClick={() => removeVariant(variant.id)}
                        type="button"
                      >
                        <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Cancel01Icon} size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  ))}
                </div>
                {errors.variants ? <p className="mt-2 max-w-[31rem] text-xs text-[#a33535]" id="menu-variants-error" role="alert">{errors.variants}</p> : null}
              </div>
            ) : null}

            <div className="border-t border-line p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[13px] font-medium text-ink">
                  Inventaris di {locations.find((location) => location.id === currentInventoryLocationId)?.name ?? "lokasi"}
                </h3>
                <label className="inline-flex h-7 cursor-pointer items-center gap-2 rounded-full bg-[#f0f0f0] px-3 text-xs text-[#555] transition-colors hover:bg-[#e8e8e8]">
                  <span>Lacak kuantitas</span>
                  <span className="relative inline-flex h-5 w-9 shrink-0 items-center">
                    <input
                      checked={fields.inventoryTracked}
                      className="peer sr-only"
                      onChange={(event) => update("inventoryTracked", event.target.checked)}
                      role="switch"
                      type="checkbox"
                    />
                    <span className="absolute inset-0 rounded-full bg-[#b8b8b8] transition-colors peer-checked:bg-[#111] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent" />
                    <span className="pointer-events-none absolute left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-4" />
                  </span>
                </label>
              </div>
              {fields.inventoryTracked ? (
                <div className="mt-3">
                  {fields.variants.length > 0 ? (
                    <label className="mb-2 block text-xs text-muted" htmlFor="menu-inventory-variant">
                      Pilihan menu
                      <DashboardSelect
                        className="mt-1 w-full"
                        height={32}
                        id="menu-inventory-variant"
                        label="Pilihan menu untuk inventaris"
                        onChange={(event) => {
                          setInventoryVariantId(event);
                          setInventoryAdjustmentOpen(false);
                        }}
                        options={fields.variants.map((variant) => ({
                          value: variant.id,
                          label: variant.label || "Pilihan belum diberi nama",
                        }))}
                        value={activeInventoryVariantId ?? ""}
                      />
                    </label>
                  ) : null}
                  <AnimatePopover.Root
                    open={inventoryAdjustmentOpen}
                    onOpenChange={(open) => {
                      if (open) openInventoryAdjustment();
                      else {
                        setInventoryAdjustmentOpen(false);
                        setInventoryError("");
                      }
                    }}
                  >
                    <AnimatePopover.Trigger asChild>
                      <button
                        aria-label={`Atur stok porsi di ${locations.find((location) => location.id === currentInventoryLocationId)?.name ?? "lokasi"}`}
                        className="group flex h-8 w-full cursor-pointer items-center gap-2 rounded-[10px] border border-[#d5d5d5] bg-white px-3 text-left text-sm text-ink shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        type="button"
                      >
                      <span className="min-w-0 flex-1 truncate">{activeInventoryQuantity}</span>
                      <HugeiconsIcon
                        aria-hidden="true"
                        className="size-4 text-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                        color="currentColor"
                        icon={FilterHorizontalIcon}
                        size={16}
                        strokeWidth={1.5}
                      />
                      <span className="border-l border-line pl-3 text-xs text-muted">Porsi tersedia</span>
                      </button>
                    </AnimatePopover.Trigger>

                    <AnimatePopover.Portal>
                      <AnimatePopover.Content
                        align="start"
                        className="z-30 w-[min(680px,calc(100vw-2rem))] rounded-2xl border border-[#dedede] bg-white p-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                        side="bottom"
                        sideOffset={6}
                      >
                      <div className="grid w-full gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1fr)_2.5rem]">
                      <label className="text-xs text-muted">
                        Tindakan
                        <DashboardSelect
                          className="mt-1 w-full"
                          height={32}
                          id="menu-inventory-adjustment-mode"
                          label="Tindakan penyesuaian stok"
                          onChange={(value) => {
                            const nextMode = value as typeof inventoryAdjustmentMode;
                            setInventoryAdjustmentMode(nextMode);
                            setInventoryQuantityDraft(
                              nextMode === "Atur ke"
                                ? String(activeInventoryVariant?.stockByLocation[inventoryDraftLocationId] ?? fields.stockByLocation[inventoryDraftLocationId] ?? 0)
                              : "0",
                            );
                          }}
                          options={inventoryAdjustmentModes}
                          value={inventoryAdjustmentMode}
                        />
                      </label>
                      <label className="text-xs text-muted">
                        Jumlah porsi
                        <input
                          aria-describedby={inventoryError ? "menu-inventory-error" : undefined}
                          aria-invalid={Boolean(inventoryError)}
                          className="mt-1 h-8 w-full rounded-[10px] border border-line px-3 text-sm text-ink max-md:text-base"
                          inputMode="numeric"
                          min="0"
                          onChange={(event) => setInventoryQuantityDraft(event.target.value)}
                          step="1"
                          type="number"
                          value={inventoryQuantityDraft}
                        />
                      </label>
                      <label className="text-xs text-muted">
                        Lokasi
                        <DashboardSelect
                          className="mt-1 w-full"
                          height={32}
                          id="menu-inventory-adjustment-location"
                          label="Lokasi penyesuaian stok"
                          onChange={(nextLocationId) => {
                            setInventoryDraftLocationId(nextLocationId);
                            const stockMap = activeInventoryVariant?.stockByLocation ?? fields.stockByLocation;
                            setInventoryQuantityDraft(
                              inventoryAdjustmentMode === "Atur ke"
                                ? String(stockMap[nextLocationId] ?? 0)
                              : "0",
                            );
                          }}
                          options={locations.map((location) => ({
                            value: location.id,
                            label: location.name,
                          }))}
                          value={inventoryDraftLocationId || currentInventoryLocationId}
                        />
                      </label>
                      <button
                        aria-label="Terapkan penyesuaian stok"
                        className="mt-5 grid size-7 cursor-pointer place-items-center rounded-full bg-[#111] text-white hover:bg-[#333] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        onClick={applyInventoryAdjustment}
                        type="button"
                      >
                        <HugeiconsIcon aria-hidden="true" color="currentColor" icon={CheckIcon} size={16} strokeWidth={1.5} />
                      </button>
                      <label className="text-xs text-muted sm:col-span-3">
                        Alasan penyesuaian
                        <DashboardSelect
                          className="mt-1 w-full"
                          height={32}
                          id="menu-inventory-adjustment-reason"
                          label="Alasan penyesuaian stok"
                          onChange={(value) => setInventoryAdjustmentReason(value as InventoryAdjustmentReason)}
                          options={inventoryAdjustmentReasons}
                          value={inventoryAdjustmentReason}
                        />
                      </label>
                      {inventoryError ? <p className="text-xs text-[#a33535] sm:col-span-3" id="menu-inventory-error" role="alert">{inventoryError}</p> : null}
                      </div>
                      </AnimatePopover.Content>
                    </AnimatePopover.Portal>
                  </AnimatePopover.Root>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      className="h-[28px] min-h-[28px] max-h-[28px] cursor-pointer rounded-full bg-[#ebebeb] px-3 text-xs leading-none text-ink transition-colors hover:bg-[#e1e1e1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      onClick={() => setHistoryOpen(true)}
                      type="button"
                    >
                      Lihat riwayat
                    </button>
                    {skuOpen ? (
                      <div className="inline-flex h-[28px] min-h-[28px] max-h-[28px] max-w-full items-center gap-1.5 rounded-full border border-[#c9cdd0] bg-white px-2.5 text-xs leading-none text-ink focus-within:border-[#767d76] focus-within:ring-2 focus-within:ring-accent/20">
                        <label className="sr-only" htmlFor="menu-field-sku">SKU</label>
                        <span>SKU</span>
                        <input
                          aria-describedby={errors.sku ? "menu-sku-error" : undefined}
                          aria-invalid={Boolean(errors.sku)}
                          autoFocus
                          className="h-6 min-w-[2ch] max-w-[24ch] border-0 bg-transparent p-0 text-left text-xs text-ink outline-none focus-visible:ring-0 max-md:text-base"
                          id="menu-field-sku"
                          maxLength={80}
                          onBlur={() => setSkuOpen(false)}
                          onChange={(event) => update("sku", event.target.value)}
                          style={{ width: `${Math.min(24, Math.max(2, fields.sku.trim().length || 2))}ch` }}
                          type="text"
                          value={fields.sku}
                        />
                      </div>
                    ) : fields.sku ? (
                      <button
                        aria-label={`Ubah SKU ${fields.sku}`}
                        className="inline-flex h-[28px] min-h-[28px] max-h-[28px] cursor-pointer items-center gap-2 rounded-full bg-[#f0f0f0] px-2.5 text-xs leading-none text-[#555] transition-colors hover:bg-[#e8e8e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        onClick={() => setSkuOpen(true)}
                        type="button"
                      >
                        <span>SKU</span>
                        <span className="max-w-[24ch] truncate rounded-full bg-white px-2 py-0.5 text-ink">
                          {fields.sku}
                        </span>
                      </button>
                    ) : (
                      <button
                        aria-label="Tambah SKU"
                        className="inline-flex h-[28px] min-h-[28px] max-h-[28px] cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-[#d5d5d5] bg-white px-3 text-xs leading-none text-[#5c5c5c] transition-colors hover:border-[#b8b8b8] hover:bg-[#f4f4f4] active:bg-[#e9e9e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        onClick={() => setSkuOpen(true)}
                        type="button"
                      >
                        <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={14} strokeWidth={1.5} />
                        SKU
                      </button>
                    )}

                    <AnimatePopover.Root
                      open={barcodeOpen}
                      onOpenChange={(open) => {
                        if (open) openBarcodePanel();
                        else closeBarcodePanel();
                      }}
                    >
                      <AnimatePopover.Trigger asChild>
                      <button
                        aria-expanded={barcodeOpen}
                        className={`inline-flex h-[28px] min-h-[28px] max-h-[28px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                          fields.barcodes.some((barcode) => barcode.value.trim())
                            ? "border-[#c9cdd0] bg-white text-ink hover:bg-[#f4f4f4]"
                            : "border-dashed border-[#d5d5d5] bg-white text-[#5c5c5c] hover:border-[#b8b8b8] hover:bg-[#f4f4f4]"
                        }`}
                        type="button"
                      >
                        {!fields.barcodes.some((barcode) => barcode.value.trim()) ? <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={14} strokeWidth={1.5} /> : null}
                        Barcode
                      </button>
                      </AnimatePopover.Trigger>
                      <AnimatePopover.Portal>
                        <AnimatePopover.Content
                          align="start"
                          className="z-30 w-[min(430px,calc(100vw-2rem))] rounded-2xl border border-[#dedede] bg-white p-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                          side="bottom"
                          sideOffset={4}
                        >
                          <div className="space-y-2">
                            {fields.barcodes.map((barcode, index) => (
                              <div className="flex h-8 items-center gap-2 rounded-[10px] border border-line px-3 focus-within:border-[#767d76] focus-within:ring-2 focus-within:ring-accent/20" key={barcode.id}>
                                <label className="sr-only" htmlFor={`menu-barcode-${barcode.id}`}>Barcode {index + 1}</label>
                                <input
                                  aria-describedby={errors.barcodes ? "menu-barcode-error" : undefined}
                                  aria-invalid={Boolean(errors.barcodes)}
                                  className="h-8 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none max-md:text-base"
                                  id={`menu-barcode-${barcode.id}`}
                                  maxLength={80}
                                  onChange={(event) => update("barcodes", fields.barcodes.map((item) => item.id === barcode.id ? { ...item, value: event.target.value } : item))}
                                  placeholder="Barcode"
                                  value={barcode.value}
                                />
                                <div className="h-full w-[5.5rem] shrink-0 border-l border-line">
                                  <DashboardSelect
                                    appearance="inline-measurement"
                                    className="w-full"
                                    height={32}
                                    id={`menu-barcode-type-${barcode.id}`}
                                    label={`Jenis barcode ${index + 1}`}
                                    onChange={(type) => update("barcodes", fields.barcodes.map((item) => item.id === barcode.id ? { ...item, type: type as BarcodeType } : item))}
                                    options={["Kustom", "GTIN", "UPC", "EAN", "ISBN", "ASIN", "NS-PID"]}
                                    value={barcode.type}
                                  />
                                </div>
                                <button aria-label={`Hapus barcode ${index + 1}`} className="grid size-7 cursor-pointer place-items-center rounded-full text-muted hover:bg-[#f0f1f0] hover:text-ink focus-visible:outline-2 focus-visible:outline-accent" onClick={() => update("barcodes", fields.barcodes.filter((item) => item.id !== barcode.id))} type="button"><HugeiconsIcon aria-hidden="true" color="currentColor" icon={Cancel01Icon} size={12} strokeWidth={1.5} /></button>
                              </div>
                            ))}
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <button
                              aria-label="Tambah barcode"
                              className="grid size-7 cursor-pointer place-items-center rounded-lg text-ink hover:bg-[#f4f4f4] focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
                              disabled={fields.barcodes.length >= 20}
                              onClick={addBarcodeEntry}
                              title="Tambah barcode"
                              type="button"
                            >
                              <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={16} strokeWidth={1.5} />
                            </button>
                            {fields.barcodes.some((barcode) => barcode.value.trim()) ? (
                              <button className="h-7 cursor-pointer px-2 text-xs text-[#a33535] hover:underline focus-visible:outline-2 focus-visible:outline-accent" onClick={() => { update("barcodes", []); setBarcodeOpen(false); }} type="button">
                                Hapus semua
                              </button>
                            ) : null}
                          </div>
                          {errors.barcodes ? <p className="mt-2 text-xs text-[#a33535]" id="menu-barcode-error" role="alert">{errors.barcodes}</p> : null}
                        </AnimatePopover.Content>
                      </AnimatePopover.Portal>
                    </AnimatePopover.Root>
                  </div>
                  <label className="mt-3 inline-flex h-7 w-fit max-w-full cursor-pointer items-center gap-2 rounded-full bg-[#f0f0f0] px-3 text-xs text-[#555] transition-colors hover:bg-[#e8e8e8]">
                    <span>Jual saat stok habis</span>
                    <span className="relative inline-flex h-5 w-9 shrink-0 items-center">
                      <input
                        checked={fields.continueSellingWhenOutOfStock}
                        className="peer sr-only"
                        disabled={!fields.inventoryTracked}
                        onChange={(event) => update("continueSellingWhenOutOfStock", event.target.checked)}
                        role="switch"
                        type="checkbox"
                      />
                      <span className="absolute inset-0 rounded-full bg-[#b8b8b8] transition-colors peer-checked:bg-[#111] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-disabled:opacity-50" />
                      <span className="pointer-events-none absolute left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-4" />
                    </span>
                  </label>
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {skuOpen ? (
                    <div className="inline-flex h-[28px] min-h-[28px] max-h-[28px] max-w-full items-center gap-1.5 rounded-full border border-[#c9cdd0] bg-white px-2.5 text-xs leading-none text-ink focus-within:border-[#767d76] focus-within:ring-2 focus-within:ring-accent/20">
                      <label className="sr-only" htmlFor="menu-field-sku">SKU</label>
                      <span>SKU</span>
                      <input
                        aria-describedby={errors.sku ? "menu-sku-error" : undefined}
                        aria-invalid={Boolean(errors.sku)}
                        autoFocus
                        className="h-6 min-w-[2ch] max-w-[24ch] border-0 bg-transparent p-0 text-left text-xs text-ink outline-none focus-visible:ring-0 max-md:text-base"
                        id="menu-field-sku"
                        maxLength={80}
                        onBlur={() => setSkuOpen(false)}
                        onChange={(event) => update("sku", event.target.value)}
                        style={{ width: `${Math.min(24, Math.max(2, fields.sku.trim().length || 2))}ch` }}
                        type="text"
                        value={fields.sku}
                      />
                    </div>
                  ) : fields.sku ? (
                    <button
                      aria-label={`Ubah SKU ${fields.sku}`}
                      className="inline-flex h-[28px] min-h-[28px] max-h-[28px] cursor-pointer items-center gap-2 rounded-full bg-[#f0f0f0] px-2.5 text-xs leading-none text-[#555] transition-colors hover:bg-[#e8e8e8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      onClick={() => setSkuOpen(true)}
                      type="button"
                    >
                      <span>SKU</span>
                      <span className="max-w-[24ch] truncate rounded-full bg-white px-2 py-0.5 text-ink">{fields.sku}</span>
                    </button>
                  ) : (
                    <button
                      aria-label="Tambah SKU"
                      className="inline-flex h-[28px] min-h-[28px] max-h-[28px] cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-[#d5d5d5] bg-white px-3 text-xs leading-none text-[#5c5c5c] transition-colors hover:border-[#b8b8b8] hover:bg-[#f4f4f4] active:bg-[#e9e9e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      onClick={() => setSkuOpen(true)}
                      type="button"
                    >
                      <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={14} strokeWidth={1.5} />SKU
                    </button>
                  )}
                  <AnimatePopover.Root
                    open={barcodeOpen}
                    onOpenChange={(open) => {
                      if (open) openBarcodePanel();
                      else closeBarcodePanel();
                    }}
                  >
                    <AnimatePopover.Trigger asChild>
                      <button className={`inline-flex h-[28px] min-h-[28px] max-h-[28px] cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${fields.barcodes.some((barcode) => barcode.value.trim()) ? "border-[#c9cdd0] bg-white text-ink hover:bg-[#f4f4f4]" : "border-dashed border-[#d5d5d5] bg-white text-[#5c5c5c] hover:border-[#b8b8b8] hover:bg-[#f4f4f4]"}`} type="button">
                        {!fields.barcodes.some((barcode) => barcode.value.trim()) ? <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={14} strokeWidth={1.5} /> : null}Barcode
                      </button>
                    </AnimatePopover.Trigger>
                    <AnimatePopover.Portal>
                      <AnimatePopover.Content
                        align="start"
                        className="z-30 w-[min(430px,calc(100vw-2rem))] rounded-2xl border border-[#dedede] bg-white p-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                        side="bottom"
                        sideOffset={4}
                      >
                      {fields.barcodes.map((barcode, index) => (
                        <div className="mb-2 flex h-8 items-center gap-2 rounded-[10px] border border-line px-3" key={barcode.id}>
                          <label className="sr-only" htmlFor={`menu-barcode-off-${barcode.id}`}>Barcode {index + 1}</label>
                          <input aria-describedby={errors.barcodes ? "menu-barcode-off-error" : undefined} aria-invalid={Boolean(errors.barcodes)} className="h-8 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none max-md:text-base" id={`menu-barcode-off-${barcode.id}`} maxLength={80} onChange={(event) => update("barcodes", fields.barcodes.map((item) => item.id === barcode.id ? { ...item, value: event.target.value } : item))} placeholder="Barcode" value={barcode.value} />
                          <div className="h-full w-[5.5rem] shrink-0 border-l border-line">
                            <DashboardSelect
                              appearance="inline-measurement"
                              className="w-full"
                              height={32}
                              id={`menu-barcode-off-type-${barcode.id}`}
                              label={`Jenis barcode ${index + 1}`}
                              onChange={(type) => update("barcodes", fields.barcodes.map((item) => item.id === barcode.id ? { ...item, type: type as BarcodeType } : item))}
                              options={["Kustom", "GTIN", "UPC", "EAN", "ISBN", "ASIN", "NS-PID"]}
                              value={barcode.type}
                            />
                          </div>
                          <button aria-label={`Hapus barcode ${index + 1}`} className="grid size-7 cursor-pointer place-items-center rounded-full text-muted hover:bg-[#f0f1f0] hover:text-ink focus-visible:outline-2 focus-visible:outline-accent" onClick={() => update("barcodes", fields.barcodes.filter((item) => item.id !== barcode.id))} type="button"><HugeiconsIcon aria-hidden="true" color="currentColor" icon={Cancel01Icon} size={12} strokeWidth={1.5} /></button>
                        </div>
                      ))}
                      <div className="flex items-center justify-between">
                        <button aria-label="Tambah barcode" className="grid size-7 cursor-pointer place-items-center rounded-lg text-ink hover:bg-[#f4f4f4] focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50" disabled={fields.barcodes.length >= 20} onClick={addBarcodeEntry} title="Tambah barcode" type="button"><HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={16} strokeWidth={1.5} /></button>
                        {fields.barcodes.some((barcode) => barcode.value.trim()) ? <button className="h-7 cursor-pointer px-2 text-xs text-[#a33535] hover:underline focus-visible:outline-2 focus-visible:outline-accent" onClick={() => { update("barcodes", []); setBarcodeOpen(false); }} type="button">Hapus semua</button> : null}
                      </div>
                      {errors.barcodes ? <p className="mt-2 text-xs text-[#a33535]" id="menu-barcode-off-error" role="alert">{errors.barcodes}</p> : null}
                      </AnimatePopover.Content>
                    </AnimatePopover.Portal>
                  </AnimatePopover.Root>
                </div>
              )}
            </div>

            <div className="border-t border-line p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-ink">Pengiriman</h3>
                <label className="inline-flex h-7 min-h-7 max-h-7 cursor-pointer items-center gap-2 rounded-full bg-[#f0f0f0] px-3 text-xs leading-none text-[#555] transition-colors hover:bg-[#e8e8e8]">
                  <span>Perlu pengantaran fisik</span>
                  <span className="relative inline-flex h-5 w-9 shrink-0 items-center">
                    <input
                      checked={fields.physical}
                      className="peer sr-only"
                      onChange={(event) => {
                        update("physical", event.target.checked);
                        if (!event.target.checked) {
                          setPackageCreateOpen(false);
                          setDeliveryAreasOpen(false);
                          setHsCodeOpen(false);
                        }
                      }}
                      role="switch"
                      type="checkbox"
                    />
                    <span className="absolute inset-0 rounded-full bg-[#b8b8b8] transition-colors peer-checked:bg-[#111] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent" />
                    <span className="pointer-events-none absolute left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-4" />
                  </span>
                </label>
              </div>
              {fields.physical ? (
                <div className="mt-3 grid grid-cols-1 gap-3">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs text-muted" htmlFor="menu-field-weight">Berat produk</label>
                      <div className="mt-1 flex h-8 overflow-hidden rounded-[10px] border border-line focus-within:border-[#767d76] focus-within:ring-2 focus-within:ring-accent/20">
                        <input
                          aria-describedby={errors.weight ? "menu-weight-error" : undefined}
                          aria-invalid={Boolean(errors.weight)}
                          className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-ink outline-none max-md:text-base"
                          id="menu-field-weight"
                          inputMode="decimal"
                          min="0"
                          onChange={(event) => update("weight", event.target.value)}
                          step="any"
                          type="number"
                          value={fields.weight}
                        />
                        <div className="border-l border-line">
                          <DashboardSelect
                            appearance="inline-measurement"
                            className="w-[4.5rem] shrink-0"
                            height={32}
                            id="menu-field-weightUnit"
                            label="Satuan berat"
                            onChange={(unit) => changeWeightUnit(unit as Fields["weightUnit"])}
                            options={["g", "kg", "lb", "oz"]}
                            value={fields.weightUnit}
                          />
                        </div>
                      </div>
                      {errors.weight ? <p className="mt-1 text-xs text-[#a33535]" id="menu-weight-error">{errors.weight}</p> : null}
                    </div>
                    <div>
                      <label className="block text-xs text-muted">Dimensi setelah dikemas</label>
                      <div className="mt-1 flex h-8 min-w-0 items-center rounded-[10px] border border-line focus-within:border-[#767d76] focus-within:ring-2 focus-within:ring-accent/20">
                        {(["length", "width", "height"] as const).map((dimension, index) => (
                          <div className="flex min-w-0 flex-1 items-center" key={dimension}>
                            {index > 0 ? <span aria-hidden="true" className="px-1 text-xs text-muted">×</span> : null}
                            <label className="sr-only" htmlFor={`menu-field-${dimension}`}>
                              {dimension === "length" ? "Panjang" : dimension === "width" ? "Lebar" : "Tinggi"}
                            </label>
                            <span aria-hidden="true" className="pl-2 text-xs text-muted">
                              {dimension === "length" ? "P" : dimension === "width" ? "L" : "T"}
                            </span>
                            <input
                              aria-describedby={errors.dimensions ? "menu-dimensions-error" : undefined}
                              aria-invalid={Boolean(errors.dimensions)}
                              className="h-full min-w-0 flex-1 bg-transparent px-1 text-xs text-ink outline-none max-md:text-base"
                              id={`menu-field-${dimension}`}
                              inputMode="decimal"
                              min="0"
                              onChange={(event) => update("dimensions", { ...fields.dimensions, [dimension]: event.target.value })}
                              step="any"
                              type="number"
                              value={fields.dimensions[dimension]}
                            />
                          </div>
                        ))}
                        <div className="h-full border-l border-line">
                          <DashboardSelect
                            appearance="inline-measurement"
                            className="w-[4.5rem] shrink-0"
                            height={32}
                            id="menu-field-dimensionsUnit"
                            label="Satuan dimensi"
                            onChange={(unit) => changeDimensionsUnit(unit as Fields["dimensionsUnit"])}
                            options={["cm", "in"]}
                            value={fields.dimensionsUnit}
                          />
                        </div>
                      </div>
                      {errors.dimensions ? <p className="mt-1 text-xs text-[#a33535]" id="menu-dimensions-error">{errors.dimensions}</p> : null}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    <div className="grid grid-cols-1 gap-2">
                      <label className="block text-xs text-muted" htmlFor="menu-field-packageName">
                        Kemasan untuk satu menu
                        <DashboardSelect
                          className="mt-1 w-full"
                          height={32}
                          id="menu-field-packageName"
                          label="Kemasan untuk satu menu"
                          onChange={(value) => update("packageName", value === noPackageValue ? "" : value)}
                          options={[
                            { value: noPackageValue, label: "Pilih kemasan" },
                            ...packageOptions.map((name) => ({ value: name, label: name })),
                          ]}
                          value={fields.packageName || noPackageValue}
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <div className="w-[11rem] shrink-0">
                        <DashboardSelect
                          className="w-full"
                          height={32}
                          id="menu-field-originLocationId"
                          label="Dapur asal"
                          onChange={(value) => update("originLocationId", value)}
                          options={locations.map((location) => ({
                            value: location.id,
                            label: location.name,
                          }))}
                          value={fields.originLocationId || primaryLocationId}
                        />
                      </div>
                      <AnimatePopover.Root
                        open={packageCreateOpen}
                        onOpenChange={setPackageCreateOpen}
                      >
                        <AnimatePopover.Trigger asChild>
                          <button
                            className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-[#d5d5d5] bg-white px-3 text-xs leading-none text-[#5c5c5c] transition-colors hover:border-[#b8b8b8] hover:bg-[#f4f4f4] active:bg-[#e9e9e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                            onClick={() => setPackageDraftName(fields.packageName)}
                            type="button"
                          >
                            <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={14} strokeWidth={1.5} />
                            Kemasan baru
                          </button>
                        </AnimatePopover.Trigger>
                        <AnimatePopover.Portal>
                          <AnimatePopover.Content
                            align="start"
                            className="z-30 w-[min(360px,calc(100vw-2rem))] rounded-2xl border border-[#dedede] bg-white p-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                            side="bottom"
                            sideOffset={4}
                          >
                            <label className="block text-xs text-muted" htmlFor="menu-package-name-draft">
                              Nama kemasan
                              <input
                                className="mt-1 h-8 w-full rounded-[10px] border border-line px-3 text-sm text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                                id="menu-package-name-draft"
                                maxLength={120}
                                onChange={(event) => setPackageDraftName(event.target.value)}
                                onKeyDown={(event) => {
                                  if (event.key === "Enter") {
                                    event.preventDefault();
                                    savePackageName();
                                  }
                                }}
                                placeholder="Contoh: kotak makan"
                                value={packageDraftName}
                              />
                            </label>
                            <div className="mt-2 flex justify-end">
                              <button
                                className="h-7 cursor-pointer rounded-full bg-[#111] px-3 text-xs leading-none text-white hover:bg-[#333] disabled:cursor-not-allowed disabled:opacity-50"
                                disabled={!packageDraftName.trim()}
                                onClick={savePackageName}
                                type="button"
                              >
                                Simpan kemasan
                              </button>
                            </div>
                          </AnimatePopover.Content>
                        </AnimatePopover.Portal>
                      </AnimatePopover.Root>

                      <AnimatePopover.Root open={deliveryAreasOpen} onOpenChange={setDeliveryAreasOpen}>
                        <AnimatePopover.Trigger asChild>
                          <button
                            className={`cursor-pointer rounded-full border px-3 text-xs leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none ${
                              fields.deliveryAreas.length
                                ? "inline-flex h-7 shrink-0 items-center gap-1.5 border-[#c9cdd0] bg-white text-ink hover:bg-[#f4f4f4] active:bg-[#ececec]"
                                : "inline-flex h-7 shrink-0 items-center gap-1.5 border-dashed border-[#d5d5d5] bg-white text-[#5c5c5c] hover:border-[#b8b8b8] hover:bg-[#f4f4f4] active:bg-[#e9e9e9]"
                            }`}
                            onClick={() => {
                              if (!deliveryAreasOpen) setDeliveryAreaDraft("");
                            }}
                            type="button"
                          >
                            {fields.deliveryAreas.length ? (
                              `Area pengantaran · ${fields.deliveryAreas.length}`
                            ) : (
                              <>
                                <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={14} strokeWidth={1.5} />
                                Area pengantaran
                              </>
                            )}
                          </button>
                        </AnimatePopover.Trigger>
                        <AnimatePopover.Portal>
                          <AnimatePopover.Content
                            align="start"
                            className="z-30 w-[min(380px,calc(100vw-2rem))] rounded-2xl border border-[#dedede] bg-white p-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                            side="bottom"
                            sideOffset={4}
                          >
                            <div>
                              <label className="block text-xs text-muted" htmlFor="menu-field-deliveryArea">
                                Area pengantaran
                              </label>
                              <div className="mt-1 flex gap-2">
                                <input
                                  aria-describedby={errors.deliveryAreas ? "menu-area-error" : undefined}
                                  aria-invalid={Boolean(errors.deliveryAreas)}
                                  className="h-8 min-w-0 flex-1 rounded-[10px] border border-line px-2.5 text-sm text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                                  id="menu-field-deliveryArea"
                                  maxLength={80}
                                  onChange={(event) => setDeliveryAreaDraft(event.target.value)}
                                  onKeyDown={(event) => {
                                    if (event.key === "Enter") {
                                      event.preventDefault();
                                      addDeliveryArea();
                                    }
                                  }}
                                  placeholder="Contoh: Jakarta Selatan"
                                  value={deliveryAreaDraft}
                                />
                                <button
                                  className="h-7 cursor-pointer rounded-full border border-line px-3 text-xs leading-none text-ink hover:bg-[#f4f4f4] disabled:cursor-not-allowed disabled:opacity-50"
                                  disabled={!deliveryAreaDraft.trim() || fields.deliveryAreas.length >= 50}
                                  onClick={addDeliveryArea}
                                  type="button"
                                >
                                  Tambah
                                </button>
                              </div>
                              {errors.deliveryAreas ? <p className="mt-1 text-xs text-[#a33535]" id="menu-area-error">{errors.deliveryAreas}</p> : null}
                              {fields.deliveryAreas.length ? (
                                <div className="mt-2 flex flex-wrap gap-2">
                                  {fields.deliveryAreas.map((area) => (
                                    <span className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#f0f1f0] pl-2 text-xs text-ink" key={area}>
                                      {area}
                                      <button
                                        aria-label={`Hapus area ${area}`}
                                        className="grid size-6 cursor-pointer place-items-center rounded-md text-muted hover:bg-white/70 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                                        onClick={() => update("deliveryAreas", fields.deliveryAreas.filter((item) => item !== area))}
                                        type="button"
                                      >
                                        <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Cancel01Icon} size={12} strokeWidth={1.5} />
                                      </button>
                                    </span>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          </AnimatePopover.Content>
                        </AnimatePopover.Portal>
                      </AnimatePopover.Root>

                      <AnimatePopover.Root open={hsCodeOpen} onOpenChange={setHsCodeOpen}>
                        <AnimatePopover.Trigger asChild>
                          <button
                            className={`cursor-pointer rounded-full border px-3 text-xs leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none ${
                              fields.hsCode
                                ? "inline-flex h-7 shrink-0 items-center gap-1.5 border-[#c9cdd0] bg-white text-ink hover:bg-[#f4f4f4] active:bg-[#ececec]"
                                : "inline-flex h-7 shrink-0 items-center gap-1.5 border-dashed border-[#d5d5d5] bg-white text-[#5c5c5c] hover:border-[#b8b8b8] hover:bg-[#f4f4f4] active:bg-[#e9e9e9]"
                            }`}
                            type="button"
                          >
                            {fields.hsCode ? (
                              `Kode HS · ${fields.hsCode}`
                            ) : (
                              <>
                                <HugeiconsIcon aria-hidden="true" color="currentColor" icon={Add01Icon} size={14} strokeWidth={1.5} />
                                Kode HS
                              </>
                            )}
                          </button>
                        </AnimatePopover.Trigger>
                        <AnimatePopover.Portal>
                          <AnimatePopover.Content
                            align="start"
                            className="z-30 w-[min(280px,calc(100vw-2rem))] rounded-2xl border border-[#dedede] bg-white p-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                            side="bottom"
                            sideOffset={4}
                          >
                            <label className="block text-xs text-muted" htmlFor="menu-field-hsCode">
                              Kode HS (opsional)
                              <input
                                aria-describedby={errors.hsCode ? "menu-hs-error" : undefined}
                                aria-invalid={Boolean(errors.hsCode)}
                                className="mt-1 h-8 w-full rounded-[10px] border border-line px-2.5 text-sm text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                                id="menu-field-hsCode"
                                inputMode="numeric"
                                maxLength={12}
                                onChange={(event) => update("hsCode", event.target.value)}
                                placeholder="6 sampai 12 digit"
                                value={fields.hsCode}
                              />
                            </label>
                            {errors.hsCode ? <p className="mt-1 text-xs text-[#a33535]" id="menu-hs-error">{errors.hsCode}</p> : null}
                          </AnimatePopover.Content>
                        </AnimatePopover.Portal>
                      </AnimatePopover.Root>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
            </section>
          </div>
        </div>

        <aside className="grid content-start gap-4">
          <section className="border-b border-line pb-3">
            <AnimateDropdownMenu.Root>
              <AnimateDropdownMenu.Trigger asChild>
                <button
                  aria-label={`Status menu: ${fields.status}`}
                  className="flex h-7 max-w-full w-fit min-w-0 cursor-pointer items-center gap-2 rounded-full bg-[#f2f2f2] px-2 text-left text-[13px] text-ink transition-colors duration-100 hover:bg-[#ebebeb] active:bg-[#e6e6e6] data-[state=open]:bg-[#ebebeb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                  data-slot="menu-status-trigger"
                  type="button"
                >
                  <span
                    aria-hidden="true"
                    className={`size-2 shrink-0 rounded-full ${
                      fields.status === "Aktif"
                        ? "bg-[#22c55e] shadow-[0_0_0_2px_rgba(34,197,94,0.18)]"
                        : "bg-[#666666]"
                    }`}
                  />
                  <span className="min-w-0 flex-1 truncate">{fields.status}</span>
                  <HugeiconsIcon
                    aria-hidden="true"
                    className="size-3.5 shrink-0"
                    color="currentColor"
                    icon={ChevronDownIcon}
                    size={14}
                    strokeWidth={1.5}
                  />
                </button>
              </AnimateDropdownMenu.Trigger>
              <AnimateDropdownMenu.Portal>
                <AnimateDropdownMenu.Content
                  align="end"
                  className="group/status z-50 w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-line bg-white p-1.5 text-ink shadow-[0_12px_28px_rgba(0,0,0,0.14)]"
                  sideOffset={4}
                >
                  {menuStatusOptions.map((option) => (
                    <AnimateDropdownMenu.Item
                      className={`flex min-h-14 w-full cursor-default items-start gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] text-ink outline-none active:bg-[#e6e6e6] data-[highlighted]:bg-[#f2f2f2] ${
                        fields.status === option.value ? "bg-[#f2f2f2] group-has-data-[highlighted]/status:not-data-[highlighted]:bg-transparent" : ""
                      }`}
                      key={option.value}
                      onSelect={() => update("status", option.value)}
                    >
                      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center">
                        {fields.status === option.value ? (
                          <HugeiconsIcon
                            aria-hidden="true"
                            className="size-4"
                            color="currentColor"
                            icon={CheckIcon}
                            size={16}
                            strokeWidth={1.5}
                          />
                        ) : null}
                      </span>
                      <span className="min-w-0">
                        <span className="block leading-5 font-medium">{option.value}</span>
                        <span className="mt-0.5 block text-xs leading-4 text-muted">
                          {option.description}
                        </span>
                      </span>
                    </AnimateDropdownMenu.Item>
                  ))}
                </AnimateDropdownMenu.Content>
              </AnimateDropdownMenu.Portal>
            </AnimateDropdownMenu.Root>
          </section>
          <section className="grid content-start gap-2">
            <div className="grid grid-cols-[85px_minmax(0,1fr)] items-center gap-2 text-[13px] text-ink">
              <span className="text-muted">Kategori</span>
              <Combobox.Root
                filter={(value, query) =>
                  categoryLabel(value)
                    .toLocaleLowerCase("id-ID")
                    .includes(query.trim().toLocaleLowerCase("id-ID"))
                }
                inputValue={categorySearch}
                itemToStringLabel={categoryLabel}
                items={categoryOptions.map((option) => option.value)}
                onInputValueChange={(value) => setCategorySearch(value)}
                onOpenChange={(open) => {
                  if (!open) setCategorySearch("");
                }}
                onValueChange={(value) => {
                  if (typeof value !== "string") return;
                  update("categoryId", value === noCategoryValue ? "" : value);
                  setCategorySearch("");
                }}
                value={selectedCategoryValue}
              >
                <Combobox.Label className="sr-only">Kategori menu</Combobox.Label>
                <Combobox.Trigger
                  aria-label={`Kategori menu: ${categoryLabel(selectedCategoryValue)}`}
                  className="flex h-7 w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-full border border-transparent bg-transparent px-2 text-[13px] text-ink transition-[background-color,box-shadow] duration-100 ease-out hover:bg-[#f2f2f2] active:bg-[#e5e5e5] aria-expanded:bg-[#f2f2f2] focus-visible:ring-2 focus-visible:ring-accent/40 motion-reduce:transition-none"
                  id="menu-field-categoryId"
                >
                  <span className="min-w-0 flex-1 truncate text-right">
                    {categoryLabel(selectedCategoryValue)}
                  </span>
                  <HugeiconsIcon
                    aria-hidden="true"
                    className="size-4 shrink-0 text-[#4a4a4a]"
                    color="currentColor"
                    icon={UnfoldMoreIcon}
                    size={16}
                    strokeWidth={1.5}
                  />
                </Combobox.Trigger>
                <Combobox.Portal>
                  <Combobox.Positioner align="start" className="isolate z-50" sideOffset={4}>
                    <Combobox.Popup
                      className="w-[min(320px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#e5e5e5] bg-white text-[13px] text-ink shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                      initialFocus={true}
                    >
                      <div className="flex h-8 items-center gap-2 border-b border-line px-3">
                        <HugeiconsIcon
                          aria-hidden="true"
                          className="size-4 shrink-0 text-muted"
                          color="currentColor"
                          icon={Search01Icon}
                          size={16}
                          strokeWidth={1.5}
                        />
                        <Combobox.Input
                          aria-label="Cari kategori menu"
                          className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                          placeholder="Cari kategori"
                        />
                      </div>
                      <Combobox.Empty className="text-center text-sm text-muted">
                        <span className="block px-4 py-6">Tidak ada kategori yang cocok.</span>
                      </Combobox.Empty>
                      <Combobox.List className="group/options max-h-72 overflow-y-auto p-1">
                        {(optionValue: string, index: number) => (
                          <Combobox.Item
                            className="flex min-h-9 w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm text-ink outline-none data-[highlighted]:bg-[#f2f2f2] [&:not([data-highlighted])>[data-slot=item-highlight]]:invisible data-[selected]:bg-[#f2f2f2] group-has-data-[highlighted]/options:data-[selected]:not-data-[highlighted]:bg-transparent active:bg-[#e6e6e6]"
                            index={index}
                            key={optionValue}
                            value={optionValue}
                          >
                            <span className="truncate">{categoryLabel(optionValue)}</span>
                            {optionValue === selectedCategoryValue ? (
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
            </div>
            <label className="grid grid-cols-[85px_minmax(0,1fr)] items-center gap-2 text-[13px] text-ink" htmlFor="menu-field-service">
              <span className="text-muted">Layanan</span>
              <DashboardSelect
                appearance="menu-metadata"
                className="w-full cursor-pointer text-[13px]"
                height={28}
                id="menu-field-service"
                label="Layanan menu"
                onChange={(value) => update("service", value as MenuService)}
                options={(["Langganan", "Acara", "Keduanya"] as const).map((service) => ({
                  value: service,
                  label: service,
                }))}
                value={fields.service}
              />
            </label>
            <label className="grid grid-cols-[85px_minmax(0,1fr)] items-center gap-2 text-[13px] text-ink" htmlFor="menu-field-portionLabel">
              <span className="text-muted">Ukuran porsi</span>
              <input
                aria-describedby={errors.portionLabel ? "menu-portion-error" : undefined}
                aria-invalid={Boolean(errors.portionLabel)}
                className="h-7 w-full rounded-full border border-transparent bg-transparent px-2 text-right text-[13px] text-ink outline-none transition-[background-color,box-shadow] duration-100 ease-out hover:bg-[#f2f2f2] active:bg-[#e5e5e5] focus-visible:border-[#35684a] focus-visible:ring-2 focus-visible:ring-accent/30 motion-reduce:transition-none max-md:text-base"
                id="menu-field-portionLabel"
                maxLength={120}
                onChange={(event) => update("portionLabel", event.target.value)}
                required
                value={fields.portionLabel}
              />
            </label>
            {errors.portionLabel ? (
              <p className="mt-1 text-xs text-[#a33535]" id="menu-portion-error">
                {errors.portionLabel}
              </p>
            ) : null}
          </section>
          <section className="border-t border-line pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-medium text-ink">Koleksi</h3>
              <Combobox.Root
                filter={(value, query) =>
                  value.toLocaleLowerCase("id-ID").includes(query.trim().toLocaleLowerCase("id-ID"))
                }
                inputValue={collectionSearch}
                items={collectionOptions}
                multiple
                onInputValueChange={(value) => setCollectionSearch(value)}
                onOpenChange={(open) => {
                  if (!open) {
                    setCollectionSearch("");
                    setCollectionCreateOpen(false);
                    setCollectionDraftName("");
                  }
                }}
                onValueChange={(value) => {
                  if (Array.isArray(value)) {
                    update(
                      "collections",
                      value.filter((item): item is string => typeof item === "string"),
                    );
                  }
                }}
                value={fields.collections}
              >
                <Combobox.Label className="sr-only">Koleksi menu</Combobox.Label>
                <Combobox.Trigger
                  aria-label="Pilih koleksi"
                  className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors duration-100 hover:bg-[#f2f2f2] hover:text-ink active:bg-[#e6e6e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                  type="button"
                >
                  <HugeiconsIcon
                    aria-hidden="true"
                    className="size-4"
                    color="currentColor"
                    icon={Add01Icon}
                    size={16}
                    strokeWidth={1.5}
                  />
                </Combobox.Trigger>
                <Combobox.Portal>
                  <Combobox.Positioner align="end" className="isolate z-50" sideOffset={4}>
                    <Combobox.Popup
                      className="w-[min(380px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#e5e5e5] bg-white text-ink shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                      initialFocus={true}
                    >
                      <div className="px-3 pt-3 pb-2 text-[13px] font-medium">Koleksi</div>
                      <div className="flex h-8 items-center gap-2 border-b border-line px-3">
                        <HugeiconsIcon
                          aria-hidden="true"
                          className="size-4 shrink-0 text-muted"
                          color="currentColor"
                          icon={Search01Icon}
                          size={16}
                          strokeWidth={1.5}
                        />
                        <Combobox.Input
                          aria-label="Cari koleksi"
                          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
                          placeholder="Cari atau tambahkan koleksi"
                        />
                      </div>
                      <Combobox.Empty className="text-center text-sm text-muted">
                        <span className="block px-3 py-4">
                          {collectionSearch.trim()
                            ? "Tidak ada koleksi yang cocok."
                            : "Belum ada koleksi."}
                        </span>
                      </Combobox.Empty>
                      <Combobox.List className="group/options max-h-60 overflow-y-auto p-1">
                        {(collection: string, index: number) => {
                          const selected = fields.collections.includes(collection);
                          return (
                            <Combobox.Item
                              className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-ink outline-none data-[highlighted]:bg-[#f2f2f2] [&:not([data-highlighted])>[data-slot=item-highlight]]:invisible data-[selected]:bg-[#f2f2f2] group-has-data-[highlighted]/options:data-[selected]:not-data-[highlighted]:bg-transparent active:bg-[#e6e6e6]"
                              index={index}
                              key={collection}
                              value={collection}
                            >
                              <span
                                aria-hidden="true"
                                className={`grid size-4 shrink-0 place-items-center rounded-[4px] border ${
                                  selected
                                    ? "border-[#202223] bg-[#202223] text-white"
                                    : "border-[#c9cdd0] bg-white"
                                }`}
                              >
                                {selected ? (
                                  <HugeiconsIcon
                                    aria-hidden="true"
                                    className="size-3"
                                    color="currentColor"
                                    icon={CheckIcon}
                                    size={12}
                                    strokeWidth={1.5}
                                  />
                                ) : null}
                              </span>
                              <span className="min-w-0 flex-1 truncate">{collection}</span>
                            </Combobox.Item>
                          );
                        }}
                      </Combobox.List>
                      <div className="border-t border-line p-1.5">
                        {collectionCreateOpen ? (
                          <div className="flex items-center gap-2">
                            <input
                              aria-label="Nama koleksi baru"
                              autoFocus
                              className="h-8 min-w-0 flex-1 rounded-[10px] border border-line px-2.5 text-sm outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                              maxLength={80}
                              onChange={(event) => setCollectionDraftName(event.target.value)}
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  event.preventDefault();
                                  saveCollection();
                                }
                              }}
                              placeholder="Nama koleksi"
                              value={collectionDraftName}
                            />
                            <button
                              className="h-7 shrink-0 rounded-full bg-[#101010] px-3 text-xs font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                              disabled={!collectionDraftName.trim()}
                              onClick={saveCollection}
                              type="button"
                            >
                              Tambah
                            </button>
                          </div>
                        ) : (
                          <button
                            className="flex min-h-10 w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 text-left text-[13px] font-medium text-ink transition-colors duration-100 hover:bg-[#f2f2f2] active:bg-[#e6e6e6] focus-visible:outline-2 focus-visible:outline-accent motion-reduce:transition-none"
                            onClick={() => {
                              setCollectionDraftName(collectionSearch.trim());
                              setCollectionSearch("");
                              setCollectionCreateOpen(true);
                            }}
                            type="button"
                          >
                            <HugeiconsIcon
                              aria-hidden="true"
                              className="size-4 shrink-0 text-muted"
                              color="currentColor"
                              icon={Add01Icon}
                              size={16}
                              strokeWidth={1.5}
                            />
                            Tambah koleksi baru
                          </button>
                        )}
                      </div>
                    </Combobox.Popup>
                  </Combobox.Positioner>
                </Combobox.Portal>
              </Combobox.Root>
            </div>
            {fields.collections.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {fields.collections.map((collection) => (
                  <span
                    className="group inline-flex h-7 max-w-full items-center gap-1 rounded-lg bg-[#f0f1f0] py-0 pl-2 pr-1 text-xs text-ink"
                    key={collection}
                  >
                    <span className="max-w-[150px] truncate">{collection}</span>
                    <button
                      aria-label={`Hapus koleksi ${collection}`}
                      className="grid size-11 shrink-0 place-items-center rounded-md text-muted transition-colors duration-100 hover:bg-white/70 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent motion-reduce:transition-none"
                      onClick={() =>
                        update(
                          "collections",
                          fields.collections.filter((item) => item !== collection),
                        )
                      }
                      type="button"
                    >
                      <HugeiconsIcon
                        aria-hidden="true"
                        className="size-3"
                        color="currentColor"
                        icon={Cancel01Icon}
                        size={12}
                        strokeWidth={1.5}
                      />
                    </button>
                  </span>
                ))}
              </div>
            ) : null}
          </section>
          <section className="border-t border-line pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-medium text-muted">Tag</h3>
              <Combobox.Root
                filter={(tag: string, query) =>
                  tag.toLocaleLowerCase("id-ID").includes(query.trim().toLocaleLowerCase("id-ID"))
                }
                inputValue={tagSearch}
                items={tagOptions}
                multiple
                onInputValueChange={(value) => setTagSearch(value)}
                onOpenChange={(open) => {
                  if (!open) setTagSearch("");
                }}
                onValueChange={(value) => {
                  if (Array.isArray(value)) {
                    update(
                      "tags",
                      value.filter((item): item is string => typeof item === "string"),
                    );
                  }
                }}
                value={fields.tags}
              >
                <Combobox.Label className="sr-only">Tag menu</Combobox.Label>
                <Combobox.Trigger
                  aria-label="Cari atau tambahkan tag"
                  className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-muted transition-colors duration-100 hover:bg-[#f2f2f2] hover:text-ink active:bg-[#e6e6e6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
                  type="button"
                >
                  <HugeiconsIcon
                    aria-hidden="true"
                    className="size-4"
                    color="currentColor"
                    icon={Add01Icon}
                    size={16}
                    strokeWidth={1.5}
                  />
                </Combobox.Trigger>
                <Combobox.Portal>
                  <Combobox.Positioner align="end" className="isolate z-50" sideOffset={4}>
                    <Combobox.Popup
                      className="w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#e5e5e5] bg-white text-ink shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                      initialFocus={true}
                    >
                      <div className="px-3 pt-3 pb-2 text-[13px] font-medium text-muted">Tag</div>
                      <div className="flex h-8 items-center gap-2 border-b border-line px-3">
                        <HugeiconsIcon
                          aria-hidden="true"
                          className="size-4 shrink-0 text-muted"
                          color="currentColor"
                          icon={Search01Icon}
                          size={16}
                          strokeWidth={1.5}
                        />
                        <Combobox.Input
                          aria-label="Cari atau tambahkan tag"
                          className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
                          maxLength={80}
                          placeholder="Cari atau tambahkan tag"
                        />
                      </div>
                      <Combobox.Empty className="text-sm text-muted">
                        {tagSearch.trim() ? (
                          <div className="border-t border-line px-3 py-3">
                            <p className="mb-2 text-xs text-muted">0 hasil</p>
                            <button
                              className="flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-lg px-2 text-left text-[13px] font-medium text-ink transition-colors duration-100 hover:bg-[#f2f2f2] active:bg-[#e6e6e6] focus-visible:outline-2 focus-visible:outline-accent motion-reduce:transition-none"
                              onClick={addTag}
                              type="button"
                            >
                              <HugeiconsIcon
                                aria-hidden="true"
                                className="size-4 shrink-0 text-muted"
                                color="currentColor"
                                icon={Add01Icon}
                                size={16}
                                strokeWidth={1.5}
                              />
                              Tambah &quot;{tagSearch.trim()}&quot;
                            </button>
                          </div>
                        ) : null}
                      </Combobox.Empty>
                      <Combobox.List className="group/options max-h-60 overflow-y-auto p-1">
                        {(tag: string, index: number) => (
                          <Combobox.Item
                            className="flex min-h-9 w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm text-ink outline-none data-[highlighted]:bg-[#f2f2f2] [&:not([data-highlighted])>[data-slot=item-highlight]]:invisible data-[selected]:bg-[#f2f2f2] group-has-data-[highlighted]/options:data-[selected]:not-data-[highlighted]:bg-transparent active:bg-[#e6e6e6]"
                            index={index}
                            key={tag}
                            value={tag}
                          >
                            <span className="truncate">{tag}</span>
                            {fields.tags.includes(tag) ? (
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
            </div>
            {fields.tags.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-2">
                {fields.tags.map((tag) => (
                  <span
                    className="group inline-flex h-7 max-w-full items-center gap-1 rounded-lg bg-[#f0f1f0] py-0 pl-2 pr-1 text-xs text-ink"
                    key={tag}
                  >
                    <span className="max-w-[150px] truncate">{tag}</span>
                    <button
                      aria-label={`Hapus tag ${tag}`}
                      className="grid size-11 shrink-0 place-items-center rounded-md text-muted transition-colors duration-100 hover:bg-white/70 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent motion-reduce:transition-none"
                      onClick={() =>
                        update(
                          "tags",
                          fields.tags.filter((item) => item !== tag),
                        )
                      }
                      type="button"
                    >
                      <HugeiconsIcon
                        aria-hidden="true"
                        className="size-3"
                        color="currentColor"
                        icon={Cancel01Icon}
                        size={12}
                        strokeWidth={1.5}
                      />
                    </button>
                  </span>
                ))}
              </div>
            ) : null}
          </section>
        </aside>

      </form>

      {historyOpen ? (
        <Dialog buka judul="Riwayat inventaris" onTutup={() => setHistoryOpen(false)}>
          {menuInventoryHistory.length === 0 ? (
            <p className="py-5 text-sm text-muted">
              Belum ada penyesuaian stok untuk menu ini.
            </p>
          ) : (
            <ol className="mt-2 divide-y divide-line">
              {menuInventoryHistory.map((entry) => (
                <li className="py-3" key={entry.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <p className="text-sm font-medium text-ink">
                      {entry.previousQuantity} → {entry.newQuantity} porsi
                    </p>
                    <time className="text-xs text-muted" dateTime={entry.createdAt}>
                      {new Date(entry.createdAt).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </time>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {entry.variantLabel ? `${entry.variantLabel} · ` : ""}
                    {locations.find((location) => location.id === entry.locationId)?.name ?? "Lokasi"}
                    {" · "}
                    {entry.reason}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </Dialog>
      ) : null}

    </div>
  );
}
