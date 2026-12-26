"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { MenuCsvRow } from "./menu-csv";
import { compatibleUnitPriceUnits, menuDescriptionText } from "./menu-utils";

export type MenuService = "Langganan" | "Acara" | "Keduanya";
export type MenuStatus = "Aktif" | "Draf" | "Tidak terdaftar";
export type MenuUnit =
  | "mg"
  | "g"
  | "kg"
  | "ml"
  | "cl"
  | "L"
  | "m³"
  | "mm"
  | "cm"
  | "m"
  | "m²"
  | "item"
  | "porsi"
  | "hari";
export type BarcodeType = "Kustom" | "GTIN" | "UPC" | "EAN" | "ISBN" | "ASIN" | "NS-PID";
export type MenuBarcode = {
  id: string;
  value: string;
  type: BarcodeType;
};

export type MenuVariant = {
  id: string;
  label: string;
  price: number;
  stockByLocation: Record<string, number>;
};
export type InventoryAdjustmentReason =
  | "Koreksi"
  | "Penghitungan"
  | "Diterima"
  | "Stok ulang pengembalian"
  | "Rusak"
  | "Pencurian atau kehilangan"
  | "Promosi atau donasi";
export type InventoryAdjustment = {
  id: string;
  menuId: string;
  menuName: string;
  variantId?: string;
  variantLabel?: string;
  locationId: string;
  previousQuantity: number;
  newQuantity: number;
  reason: InventoryAdjustmentReason;
  createdAt: string;
};
export type StockAdjustment = {
  locationId: string;
  variantId?: string;
  reason: InventoryAdjustmentReason;
};

export type MenuCategory = {
  id: string;
  name: string;
};

export type MenuLocation = {
  id: string;
  name: string;
  isPrimary: boolean;
};

export type MenuRecord = {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  service: MenuService;
  price: number;
  portionLabel: string;
  status: MenuStatus;
  collections: string[];
  tags: string[];
  compareAtPrice?: number;
  costPerItem?: number;
  unitPrice?: {
    quantity: number;
    unit: MenuUnit;
    baseQuantity: number;
    baseUnit: MenuUnit;
  };
  taxable: boolean;
  inventoryTracked: boolean;
  continueSellingWhenOutOfStock: boolean;
  sku: string;
  barcode: string;
  barcodeType: BarcodeType;
  barcodes: MenuBarcode[];
  physical: boolean;
  weight: number;
  weightUnit: "g" | "kg" | "lb" | "oz";
  dimensions?: { length: number; width: number; height: number };
  dimensionsUnit: "cm" | "in";
  packageName: string;
  deliveryAreas: string[];
  originLocationId: string;
  hsCode: string;
  optionName: string;
  variants: MenuVariant[];
  imageDataUrl?: string;
  stockByLocation: Record<string, number>;
};

type Catalog = {
  menus: MenuRecord[];
  categories: MenuCategory[];
  locations: MenuLocation[];
  collections: string[];
  inventoryHistory: InventoryAdjustment[];
};

type ReadResult = {
  catalog: Catalog;
  writable: boolean;
  warning: string;
};

type MenuCatalogContextValue = Catalog & {
  ready: boolean;
  notice: string;
  storageWarning: string;
  addCategory: (name: string) => boolean;
  addCollection: (name: string) => string | null;
  addLocation: (name: string, isPrimary: boolean) => boolean;
  addMenu: (menu: Omit<MenuRecord, "id">, adjustments?: StockAdjustment[]) => MenuRecord;
  updateMenu: (id: string, menu: Omit<MenuRecord, "id">, adjustments?: StockAdjustment[]) => boolean;
  updateStock: (
    menuId: string,
    locationId: string,
    quantity: number,
    variantId?: string,
    reason?: InventoryAdjustmentReason,
  ) => void;
  setMenusStatus: (ids: string[], status: MenuStatus) => void;
  importMenus: (rows: MenuCsvRow[]) => number;
  clearNotice: () => void;
};

const storageKey = "sajiola-menu-catalog-v1";
const allowedServices = new Set<MenuService>(["Langganan", "Acara", "Keduanya"]);
const allowedMenuStatuses = new Set<MenuStatus>(["Aktif", "Draf", "Tidak terdaftar"]);
const allowedMenuUnits = new Set<MenuUnit>([
  "mg",
  "g",
  "kg",
  "ml",
  "cl",
  "L",
  "m³",
  "mm",
  "cm",
  "m",
  "m²",
  "item",
  "porsi",
  "hari",
]);
const allowedBarcodeTypes = new Set<BarcodeType>([
  "Kustom",
  "GTIN",
  "UPC",
  "EAN",
  "ISBN",
  "ASIN",
  "NS-PID",
]);
const allowedInventoryReasons = new Set<InventoryAdjustmentReason>([
  "Koreksi",
  "Penghitungan",
  "Diterima",
  "Stok ulang pengembalian",
  "Rusak",
  "Pencurian atau kehilangan",
  "Promosi atau donasi",
]);
const initialCatalog: Catalog = {
  menus: [],
  categories: [],
  locations: [{ id: "dapur-utama", name: "Dapur utama", isPrimary: true }],
  collections: [],
  inventoryHistory: [],
};

const MenuCatalogContext = createContext<MenuCatalogContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isLabelList(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) => typeof item === "string" && item.trim().length > 0 && item.length <= 80,
    )
  );
}

function isImageDataUrl(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 600_000 &&
    /^data:image\/(?:png|jpeg|webp);base64,/i.test(value)
  );
}

function readVariant(value: unknown): MenuVariant | null {
  if (!isRecord(value) || !isRecord(value.stockByLocation)) return null;
  const { id, label, price, stockByLocation } = value;
  if (
    typeof id !== "string" ||
    !id ||
    typeof label !== "string" ||
    !label.trim() ||
    label.length > 80 ||
    typeof price !== "number" ||
    !Number.isSafeInteger(price) ||
    price < 1
  ) {
    return null;
  }
  const stock: Record<string, number> = {};
  for (const [locationId, quantity] of Object.entries(stockByLocation)) {
    if (!locationId || typeof quantity !== "number" || !Number.isSafeInteger(quantity) || quantity < 0) {
      return null;
    }
    stock[locationId] = quantity;
  }
  return { id, label: label.trim(), price, stockByLocation: stock };
}

function readBarcode(value: unknown): MenuBarcode | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== "string" ||
    !value.id ||
    typeof value.value !== "string" ||
    !value.value.trim() ||
    value.value.length > 80 ||
    typeof value.type !== "string" ||
    !allowedBarcodeTypes.has(value.type as BarcodeType)
  ) {
    return null;
  }
  return { id: value.id, value: value.value.trim(), type: value.type as BarcodeType };
}

function readMenu(value: unknown): MenuRecord | null {
  if (!isRecord(value)) return null;
  const {
    id,
    name,
    description,
    categoryId,
    service,
    price,
    portionLabel,
    status,
    available,
    collections,
    tags,
    compareAtPrice,
    costPerItem,
    unitPrice,
    taxable,
    inventoryTracked,
    continueSellingWhenOutOfStock,
    sku,
    barcode,
    barcodeType,
    barcodes,
    physical,
    weight,
    weightUnit,
    dimensions,
    dimensionsUnit,
    packageName,
    deliveryAreas,
    originLocationId,
    hsCode,
    optionName,
    variants,
    imageDataUrl,
    stockByLocation,
  } = value;
  const menuCollections = collections === undefined ? [] : collections;
  const menuTags = tags === undefined ? [] : tags;
  const menuAreas = deliveryAreas === undefined ? [] : deliveryAreas;
  const menuVariants = variants === undefined ? [] : Array.isArray(variants) ? variants.map(readVariant) : null;
  const validVariants = Array.isArray(menuVariants)
    ? menuVariants.filter((variant): variant is MenuVariant => variant !== null)
    : [];
  const variantNames = validVariants.map((variant) => variant.label.toLocaleLowerCase("id-ID"));
  const menuUnitPrice = unitPrice === undefined ? undefined : unitPrice;
  const menuDimensions = dimensions === undefined ? undefined : dimensions;
  const menuWeight = weight === undefined ? 0 : weight;
  const menuWeightUnit = weightUnit === undefined ? "kg" : weightUnit;
  const menuDimensionsUnit = dimensionsUnit === undefined ? "cm" : dimensionsUnit;
  const menuBarcodeType = barcodeType === undefined ? "Kustom" : barcodeType;
  const menuTaxable = taxable === undefined ? true : taxable;
  const menuInventoryTracked = inventoryTracked === undefined ? true : inventoryTracked;
  const menuContinueSelling =
    continueSellingWhenOutOfStock === undefined ? true : continueSellingWhenOutOfStock;
  const menuPhysical = physical === undefined ? true : physical;
  const menuSku = sku === undefined ? "" : sku;
  const menuBarcode = barcode === undefined ? "" : barcode;
  const menuBarcodesRaw =
    barcodes === undefined
      ? typeof menuBarcode === "string" && menuBarcode.trim()
        ? [{ id: "legacy-barcode", value: menuBarcode, type: menuBarcodeType }]
        : []
      : barcodes;
  const menuBarcodes = Array.isArray(menuBarcodesRaw) ? menuBarcodesRaw.map(readBarcode) : null;
  const validBarcodes = Array.isArray(menuBarcodes)
    ? menuBarcodes.filter((item): item is MenuBarcode => item !== null)
    : [];
  const barcodeValues = validBarcodes.map((item) => item.value.toLocaleLowerCase("id-ID"));
  const menuPackageName = packageName === undefined ? "" : packageName;
  const menuOriginLocationId = originLocationId === undefined ? "" : originLocationId;
  const menuHsCode = hsCode === undefined ? "" : hsCode;
  const menuOptionName = optionName === undefined ? "Pilihan" : optionName;
  const migratedStatus: MenuStatus | null =
    status === undefined && typeof available === "boolean"
      ? available
        ? "Aktif"
        : "Draf"
      : typeof status === "string" && allowedMenuStatuses.has(status as MenuStatus)
        ? (status as MenuStatus)
        : null;

  if (
    typeof id !== "string" ||
    !id ||
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 120 ||
    typeof description !== "string" ||
    menuDescriptionText(description).length > 1200 ||
    typeof categoryId !== "string" ||
    typeof service !== "string" ||
    !allowedServices.has(service as MenuService) ||
    typeof price !== "number" ||
    !Number.isSafeInteger(price) ||
    price < 1 ||
    typeof portionLabel !== "string" ||
    !portionLabel.trim() ||
    portionLabel.length > 120 ||
    !migratedStatus ||
    !isLabelList(menuCollections) ||
    !isLabelList(menuTags) ||
    !isLabelList(menuAreas) ||
    menuAreas.length > 50 ||
    !Array.isArray(menuVariants) ||
    menuVariants.length > 100 ||
    menuVariants.some((variant) => variant === null) ||
    new Set(variantNames).size !== variantNames.length ||
    (compareAtPrice !== undefined &&
      (typeof compareAtPrice !== "number" ||
        !Number.isSafeInteger(compareAtPrice) ||
        compareAtPrice < 1)) ||
    (costPerItem !== undefined &&
      (typeof costPerItem !== "number" ||
        !Number.isSafeInteger(costPerItem) ||
        costPerItem < 0)) ||
    (menuUnitPrice !== undefined &&
      (!isRecord(menuUnitPrice) ||
        typeof menuUnitPrice.quantity !== "number" ||
        !Number.isFinite(menuUnitPrice.quantity) ||
        menuUnitPrice.quantity <= 0 ||
        typeof menuUnitPrice.baseQuantity !== "number" ||
        !Number.isFinite(menuUnitPrice.baseQuantity) ||
        menuUnitPrice.baseQuantity <= 0 ||
        typeof menuUnitPrice.unit !== "string" ||
        !allowedMenuUnits.has(menuUnitPrice.unit as MenuUnit) ||
        typeof menuUnitPrice.baseUnit !== "string" ||
        !allowedMenuUnits.has(menuUnitPrice.baseUnit as MenuUnit) ||
        !compatibleUnitPriceUnits(menuUnitPrice.unit, menuUnitPrice.baseUnit))) ||
    typeof menuTaxable !== "boolean" ||
    typeof menuInventoryTracked !== "boolean" ||
    typeof menuContinueSelling !== "boolean" ||
    typeof menuPhysical !== "boolean" ||
    typeof menuSku !== "string" ||
    menuSku.length > 80 ||
    typeof menuBarcode !== "string" ||
    menuBarcode.length > 80 ||
    !Array.isArray(menuBarcodes) ||
    menuBarcodes.length > 20 ||
    menuBarcodes.some((item) => item === null) ||
    new Set(barcodeValues).size !== barcodeValues.length ||
    typeof menuBarcodeType !== "string" ||
    !allowedBarcodeTypes.has(menuBarcodeType as BarcodeType) ||
    typeof menuWeight !== "number" ||
    !Number.isFinite(menuWeight) ||
    menuWeight < 0 ||
    typeof menuWeightUnit !== "string" ||
    !["g", "kg", "lb", "oz"].includes(menuWeightUnit) ||
    typeof menuDimensionsUnit !== "string" ||
    !["cm", "in"].includes(menuDimensionsUnit) ||
    (menuDimensions !== undefined &&
      (!isRecord(menuDimensions) ||
        typeof menuDimensions.length !== "number" ||
        !Number.isFinite(menuDimensions.length) ||
        menuDimensions.length <= 0 ||
        typeof menuDimensions.width !== "number" ||
        !Number.isFinite(menuDimensions.width) ||
        menuDimensions.width <= 0 ||
        typeof menuDimensions.height !== "number" ||
        !Number.isFinite(menuDimensions.height) ||
        menuDimensions.height <= 0)) ||
    typeof menuPackageName !== "string" ||
    menuPackageName.length > 120 ||
    typeof menuOriginLocationId !== "string" ||
    typeof menuHsCode !== "string" ||
    (menuHsCode !== "" && !/^\d{6,12}$/.test(menuHsCode)) ||
    typeof menuOptionName !== "string" ||
    !menuOptionName.trim() ||
    menuOptionName.length > 80 ||
    !isRecord(stockByLocation) ||
    (imageDataUrl !== undefined && !isImageDataUrl(imageDataUrl))
  ) {
    return null;
  }

  const stock: Record<string, number> = {};
  for (const [locationId, quantity] of Object.entries(stockByLocation)) {
    if (
      !locationId ||
      typeof quantity !== "number" ||
      !Number.isSafeInteger(quantity) ||
      quantity < 0
    ) {
      return null;
    }
    stock[locationId] = quantity;
  }

  return {
    id,
    name: name.trim(),
    description,
    categoryId,
    service: service as MenuService,
    price,
    portionLabel: portionLabel.trim(),
    status: migratedStatus,
    collections: menuCollections.map((item) => item.trim()),
    tags: menuTags.map((item) => item.trim()),
    ...(compareAtPrice === undefined ? {} : { compareAtPrice: compareAtPrice as number }),
    ...(costPerItem === undefined ? {} : { costPerItem: costPerItem as number }),
    ...(menuUnitPrice === undefined
      ? {}
      : { unitPrice: menuUnitPrice as MenuRecord["unitPrice"] }),
    taxable: menuTaxable,
    inventoryTracked: menuInventoryTracked,
    continueSellingWhenOutOfStock: menuContinueSelling,
    sku: menuSku,
    barcode: validBarcodes[0]?.value ?? menuBarcode,
    barcodeType: validBarcodes[0]?.type ?? (menuBarcodeType as BarcodeType),
    barcodes: validBarcodes,
    physical: menuPhysical,
    weight: menuWeight,
    weightUnit: menuWeightUnit as MenuRecord["weightUnit"],
    dimensionsUnit: menuDimensionsUnit as MenuRecord["dimensionsUnit"],
    ...(menuDimensions === undefined
      ? {}
      : { dimensions: menuDimensions as MenuRecord["dimensions"] }),
    packageName: menuPackageName,
    deliveryAreas: menuAreas.map((item) => item.trim()),
    originLocationId: menuOriginLocationId,
    hsCode: menuHsCode,
    optionName: menuOptionName.trim(),
    variants: menuVariants as MenuVariant[],
    ...(typeof imageDataUrl === "string" ? { imageDataUrl } : {}),
    stockByLocation: stock,
  };
}

function readCategory(value: unknown): MenuCategory | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== "string" ||
    !value.id ||
    typeof value.name !== "string" ||
    !value.name.trim() ||
    value.name.length > 80
  ) {
    return null;
  }
  return { id: value.id, name: value.name.trim() };
}

function readLocation(value: unknown): MenuLocation | null {
  if (!isRecord(value)) return null;
  if (
    typeof value.id !== "string" ||
    !value.id ||
    typeof value.name !== "string" ||
    !value.name.trim() ||
    value.name.length > 100 ||
    typeof value.isPrimary !== "boolean"
  ) {
    return null;
  }
  return { id: value.id, name: value.name.trim(), isPrimary: value.isPrimary };
}

function readInventoryHistory(value: unknown): InventoryAdjustment[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 5000) return null;
  const entries: InventoryAdjustment[] = [];
  for (const item of value) {
    if (!isRecord(item)) return null;
    const {
      id,
      menuId,
      menuName,
      variantId,
      variantLabel,
      locationId,
      previousQuantity,
      newQuantity,
      reason,
      createdAt,
    } = item;
    if (
      typeof id !== "string" ||
      !id ||
      typeof menuId !== "string" ||
      !menuId ||
      typeof menuName !== "string" ||
      !menuName ||
      menuName.length > 120 ||
      typeof locationId !== "string" ||
      !locationId ||
      typeof previousQuantity !== "number" ||
      !Number.isSafeInteger(previousQuantity) ||
      previousQuantity < 0 ||
      typeof newQuantity !== "number" ||
      !Number.isSafeInteger(newQuantity) ||
      newQuantity < 0 ||
      typeof reason !== "string" ||
      !allowedInventoryReasons.has(reason as InventoryAdjustmentReason) ||
      typeof createdAt !== "string" ||
      !Number.isFinite(Date.parse(createdAt)) ||
      (variantId !== undefined && typeof variantId !== "string") ||
      (variantLabel !== undefined &&
        (typeof variantLabel !== "string" || variantLabel.length > 80))
    ) {
      return null;
    }
    entries.push({
      id,
      menuId,
      menuName,
      ...(typeof variantId === "string" ? { variantId } : {}),
      ...(typeof variantLabel === "string" ? { variantLabel } : {}),
      locationId,
      previousQuantity,
      newQuantity,
      reason: reason as InventoryAdjustmentReason,
      createdAt,
    });
  }
  return entries;
}

function readCatalog(): ReadResult {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return { catalog: initialCatalog, writable: true, warning: "" };

    const value: unknown = JSON.parse(raw);
    if (
      !isRecord(value) ||
      !Array.isArray(value.menus) ||
      !Array.isArray(value.categories) ||
      !Array.isArray(value.locations)
    ) {
      return {
        catalog: initialCatalog,
        writable: false,
        warning: "Data menu lokal tidak dapat dibaca. Perubahan baru hanya tersimpan selama halaman terbuka.",
      };
    }

    const menus = value.menus.map(readMenu);
    const categories = value.categories.map(readCategory);
    const locations = value.locations.map(readLocation);
    const collections = value.collections === undefined ? [] : value.collections;
    const inventoryHistory = readInventoryHistory(value.inventoryHistory);
    if (
      menus.some((item) => item === null) ||
      categories.some((item) => item === null) ||
      locations.some((item) => item === null) ||
      locations.length === 0 ||
      !isLabelList(collections) ||
      inventoryHistory === null
    ) {
      return {
        catalog: initialCatalog,
        writable: false,
        warning: "Data menu lokal tidak dapat dibaca. Perubahan baru hanya tersimpan selama halaman terbuka.",
      };
    }

    return {
      catalog: {
        menus: menus as MenuRecord[],
        categories: categories as MenuCategory[],
        locations: locations as MenuLocation[],
        collections: collections.map((item) => item.trim()),
        inventoryHistory,
      },
      writable: true,
      warning: "",
    };
  } catch {
    return {
      catalog: initialCatalog,
      writable: false,
      warning: "Penyimpanan browser tidak tersedia. Perubahan hanya tersimpan selama halaman terbuka.",
    };
  }
}

function writeCatalog(catalog: Catalog) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(catalog));
    return true;
  } catch {
    return false;
  }
}

function createId() {
  return crypto.randomUUID();
}

function inventoryEventsForMenu(
  previous: MenuRecord | undefined,
  next: MenuRecord,
  adjustments: StockAdjustment[] = [],
): InventoryAdjustment[] {
  const collect = (menu: MenuRecord | undefined) => {
    const result = new Map<
      string,
      { variantId?: string; variantLabel?: string; stockByLocation: Record<string, number> }
    >();
    if (!menu) return result;
    result.set("base", { stockByLocation: menu.stockByLocation });
    for (const variant of menu.variants) {
      result.set(variant.id, {
        variantId: variant.id,
        variantLabel: variant.label,
        stockByLocation: variant.stockByLocation,
      });
    }
    return result;
  };
  const beforeByVariant = collect(previous);
  const afterByVariant = collect(next);
  const reasons = new Map(
    adjustments.map((adjustment) => [
      `${adjustment.variantId ?? "base"}:${adjustment.locationId}`,
      adjustment.reason,
    ] as const),
  );
  const events: InventoryAdjustment[] = [];

  for (const variantKey of new Set([...beforeByVariant.keys(), ...afterByVariant.keys()])) {
    const before = beforeByVariant.get(variantKey);
    const after = afterByVariant.get(variantKey);
    const variantId = after?.variantId ?? before?.variantId;
    const variantLabel = after?.variantLabel ?? before?.variantLabel;
    const locationIds = new Set([
      ...Object.keys(before?.stockByLocation ?? {}),
      ...Object.keys(after?.stockByLocation ?? {}),
    ]);
    for (const locationId of locationIds) {
      const previousQuantity = before?.stockByLocation[locationId] ?? 0;
      const newQuantity = after?.stockByLocation[locationId] ?? 0;
      const reason = reasons.get(`${variantKey}:${locationId}`);
      if (previousQuantity === newQuantity || !reason) continue;
      events.push({
        id: createId(),
        menuId: next.id,
        menuName: next.name,
        ...(variantId ? { variantId } : {}),
        ...(variantLabel ? { variantLabel } : {}),
        locationId,
        previousQuantity,
        newQuantity,
        reason,
        createdAt: new Date().toISOString(),
      });
    }
  }
  return events;
}

export function MenuCatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState(initialCatalog);
  const [ready, setReady] = useState(false);
  const [canWrite, setCanWrite] = useState(false);
  const [notice, setNotice] = useState("");
  const [storageWarning, setStorageWarning] = useState("");

  useEffect(() => {
    const result = readCatalog();
    setCatalog(result.catalog);
    setCanWrite(result.writable);
    setStorageWarning(result.warning);
    setReady(true);
  }, []);

  function commit(next: Catalog, message = "") {
    setCatalog(next);
    setNotice(message);
    if (!canWrite) return;
    if (!writeCatalog(next)) {
      setCanWrite(false);
      setStorageWarning(
        "Penyimpanan browser penuh atau tidak tersedia. Perubahan hanya tersimpan selama halaman terbuka.",
      );
    }
  }

  function addCategory(name: string) {
    const normalized = name.trim();
    if (
      !normalized ||
      catalog.categories.some(
        (category) => category.name.toLocaleLowerCase("id-ID") === normalized.toLocaleLowerCase("id-ID"),
      )
    ) {
      return false;
    }
    commit(
      {
        ...catalog,
        categories: [...catalog.categories, { id: createId(), name: normalized }],
      },
      "Kategori ditambahkan.",
    );
    return true;
  }

  function addCollection(name: string) {
    const normalized = name.trim();
    if (!normalized || normalized.length > 80) return null;
    const existing = catalog.collections.find(
      (collection) =>
        collection.toLocaleLowerCase("id-ID") === normalized.toLocaleLowerCase("id-ID"),
    );
    if (existing) return existing;
    commit(
      { ...catalog, collections: [...catalog.collections, normalized] },
      "Koleksi ditambahkan.",
    );
    return normalized;
  }

  function addLocation(name: string, isPrimary: boolean) {
    const normalized = name.trim();
    if (
      !normalized ||
      catalog.locations.some(
        (location) => location.name.toLocaleLowerCase("id-ID") === normalized.toLocaleLowerCase("id-ID"),
      )
    ) {
      return false;
    }
    const location = { id: createId(), name: normalized, isPrimary };
    commit(
      {
        ...catalog,
        locations: [
          ...catalog.locations.map((current) => ({
            ...current,
            isPrimary: isPrimary ? false : current.isPrimary,
          })),
          location,
        ],
      },
      "Lokasi ditambahkan.",
    );
    return true;
  }

  function addMenu(menu: Omit<MenuRecord, "id">, adjustments: StockAdjustment[] = []) {
    const saved = { ...menu, id: createId() };
    const inventoryHistory = inventoryEventsForMenu(undefined, saved, adjustments);
    commit(
      {
        ...catalog,
        menus: [...catalog.menus, saved],
        inventoryHistory: [...catalog.inventoryHistory, ...inventoryHistory].slice(-5000),
      },
      "Menu berhasil disimpan.",
    );
    return saved;
  }

  function updateMenu(
    id: string,
    menu: Omit<MenuRecord, "id">,
    adjustments: StockAdjustment[] = [],
  ) {
    const previous = catalog.menus.find((item) => item.id === id);
    if (!previous) return false;
    const updated = { ...menu, id };
    const inventoryHistory = inventoryEventsForMenu(previous, updated, adjustments);
    commit(
      {
        ...catalog,
        menus: catalog.menus.map((item) => (item.id === id ? updated : item)),
        inventoryHistory: [...catalog.inventoryHistory, ...inventoryHistory].slice(-5000),
      },
      "Perubahan menu disimpan.",
    );
    return true;
  }

  function updateStock(
    menuId: string,
    locationId: string,
    quantity: number,
    variantId?: string,
    reason: InventoryAdjustmentReason = "Koreksi",
  ) {
    const menu = catalog.menus.find((item) => item.id === menuId);
    if (
      !menu ||
      !catalog.locations.some((location) => location.id === locationId) ||
      !Number.isSafeInteger(quantity) ||
      quantity < 0 ||
      (variantId && !menu.variants.some((variant) => variant.id === variantId))
    ) {
      return;
    }
    const previousQuantity = variantId
      ? menu.variants.find((variant) => variant.id === variantId)?.stockByLocation[locationId] ?? 0
      : menu.stockByLocation[locationId] ?? 0;
    if (previousQuantity === quantity) return;
    const updated = {
      ...menu,
      ...(variantId
        ? {
            variants: menu.variants.map((variant) =>
              variant.id === variantId
                ? { ...variant, stockByLocation: { ...variant.stockByLocation, [locationId]: quantity } }
                : variant,
            ),
          }
        : { stockByLocation: { ...menu.stockByLocation, [locationId]: quantity } }),
    };
    commit({
      ...catalog,
      menus: catalog.menus.map((item) => (item.id === menuId ? updated : item)),
      inventoryHistory: [
        ...catalog.inventoryHistory,
        {
          id: createId(),
          menuId,
          menuName: menu.name,
          ...(variantId
            ? {
                variantId,
                variantLabel: menu.variants.find((variant) => variant.id === variantId)?.label,
              }
            : {}),
          locationId,
          previousQuantity,
          newQuantity: quantity,
          reason,
          createdAt: new Date().toISOString(),
        },
      ].slice(-5000),
    });
  }

  function setMenusStatus(ids: string[], status: MenuStatus) {
    const selectedIds = new Set(ids);
    if (selectedIds.size === 0) return;
    commit(
      {
        ...catalog,
        menus: catalog.menus.map((menu) =>
          selectedIds.has(menu.id) ? { ...menu, status } : menu,
        ),
      },
      `${selectedIds.size} menu diperbarui.`,
    );
  }

  function importMenus(rows: MenuCsvRow[]) {
    if (rows.length === 0) return 0;

    const nextCategories = [...catalog.categories];
    const categoryIds = new Map(
      nextCategories.map((category) => [category.name.toLocaleLowerCase("id-ID"), category.id]),
    );
    const imported = rows.map((row): MenuRecord => {
      const categoryName = row.category.trim();
      let categoryId = "";
      if (categoryName) {
        const normalized = categoryName.toLocaleLowerCase("id-ID");
        categoryId = categoryIds.get(normalized) ?? "";
        if (!categoryId) {
          categoryId = createId();
          nextCategories.push({ id: categoryId, name: categoryName });
          categoryIds.set(normalized, categoryId);
        }
      }
      return {
        id: createId(),
        name: row.name,
        description: row.description,
        categoryId,
        service: row.service,
        price: row.price,
        portionLabel: row.portionLabel,
        status: row.status,
        collections: [],
        tags: [],
        taxable: row.taxable,
        inventoryTracked: row.inventoryTracked,
        continueSellingWhenOutOfStock: row.continueSellingWhenOutOfStock,
        sku: row.sku,
        barcodes: row.barcodes.map((barcode) => ({
          id: createId(),
          value: barcode.value,
          type: barcode.type,
        })),
        barcode: row.barcodes[0]?.value ?? row.barcode,
        barcodeType: row.barcodes[0]?.type ?? row.barcodeType,
        physical: row.physical,
        weight: row.weight,
        weightUnit: row.weightUnit,
        dimensionsUnit: row.dimensionsUnit,
        ...(row.compareAtPrice === undefined ? {} : { compareAtPrice: row.compareAtPrice }),
        ...(row.costPerItem === undefined ? {} : { costPerItem: row.costPerItem }),
        ...(row.unitPrice === undefined ? {} : { unitPrice: row.unitPrice }),
        ...(row.dimensions === undefined ? {} : { dimensions: row.dimensions }),
        packageName: row.packageName,
        deliveryAreas: [...row.deliveryAreas],
        originLocationId:
          catalog.locations.find(
            (location) =>
              location.name.toLocaleLowerCase("id-ID") ===
              row.originLocation.toLocaleLowerCase("id-ID"),
          )?.id ?? "",
        hsCode: row.hsCode,
        optionName: row.optionName,
        variants: row.variants.map((variant) => ({
          id: createId(),
          label: variant.label,
          price: variant.price,
          stockByLocation: Object.fromEntries(
            catalog.locations.map((location) => [location.id, 0]),
          ),
        })),
        stockByLocation: Object.fromEntries(
          catalog.locations.map((location) => [location.id, 0]),
        ),
      };
    });

    commit(
      { ...catalog, categories: nextCategories, menus: [...catalog.menus, ...imported] },
      `${imported.length} menu diimpor.`,
    );
    return imported.length;
  }

  return (
    <MenuCatalogContext.Provider
      value={{
        ...catalog,
        ready,
        notice,
        storageWarning,
        addCategory,
        addCollection,
        addLocation,
        addMenu,
        updateMenu,
        updateStock,
        setMenusStatus,
        importMenus,
        clearNotice: () => setNotice(""),
      }}
    >
      {children}
    </MenuCatalogContext.Provider>
  );
}

export function useMenuCatalog() {
  const context = useContext(MenuCatalogContext);
  if (!context) {
    throw new Error("useMenuCatalog harus dipakai di dalam MenuCatalogProvider.");
  }
  return context;
}
