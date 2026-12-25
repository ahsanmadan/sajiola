"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type MenuService = "Langganan" | "Acara" | "Keduanya";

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
  available: boolean;
  imageDataUrl?: string;
  stockByLocation: Record<string, number>;
};

type Catalog = {
  menus: MenuRecord[];
  categories: MenuCategory[];
  locations: MenuLocation[];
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
  addLocation: (name: string, isPrimary: boolean) => boolean;
  addMenu: (menu: Omit<MenuRecord, "id">) => MenuRecord;
  updateMenu: (id: string, menu: Omit<MenuRecord, "id">) => boolean;
  updateStock: (menuId: string, locationId: string, quantity: number) => void;
  clearNotice: () => void;
};

const storageKey = "sajiola-menu-catalog-v1";
const allowedServices = new Set<MenuService>(["Langganan", "Acara", "Keduanya"]);
const initialCatalog: Catalog = {
  menus: [],
  categories: [],
  locations: [{ id: "dapur-utama", name: "Dapur utama", isPrimary: true }],
};

const MenuCatalogContext = createContext<MenuCatalogContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isImageDataUrl(value: unknown): value is string {
  return (
    typeof value === "string" &&
    value.length <= 600_000 &&
    /^data:image\/(?:png|jpeg|webp);base64,/i.test(value)
  );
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
    available,
    imageDataUrl,
    stockByLocation,
  } = value;

  if (
    typeof id !== "string" ||
    !id ||
    typeof name !== "string" ||
    !name.trim() ||
    name.length > 120 ||
    typeof description !== "string" ||
    description.length > 1200 ||
    typeof categoryId !== "string" ||
    typeof service !== "string" ||
    !allowedServices.has(service as MenuService) ||
    typeof price !== "number" ||
    !Number.isSafeInteger(price) ||
    price < 1 ||
    typeof portionLabel !== "string" ||
    !portionLabel.trim() ||
    portionLabel.length > 120 ||
    typeof available !== "boolean" ||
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
    available,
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

function readCatalog(): ReadResult {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return { catalog: initialCatalog, writable: true, warning: "" };

    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || !Array.isArray(value.menus) || !Array.isArray(value.categories) || !Array.isArray(value.locations)) {
      return {
        catalog: initialCatalog,
        writable: false,
        warning: "Data menu lokal tidak dapat dibaca. Perubahan baru hanya tersimpan selama halaman terbuka.",
      };
    }

    const menus = value.menus.map(readMenu);
    const categories = value.categories.map(readCategory);
    const locations = value.locations.map(readLocation);
    if (
      menus.some((item) => item === null) ||
      categories.some((item) => item === null) ||
      locations.some((item) => item === null) ||
      locations.length === 0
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

  function addMenu(menu: Omit<MenuRecord, "id">) {
    const saved = { ...menu, id: createId() };
    commit({ ...catalog, menus: [...catalog.menus, saved] }, "Menu berhasil disimpan.");
    return saved;
  }

  function updateMenu(id: string, menu: Omit<MenuRecord, "id">) {
    if (!catalog.menus.some((item) => item.id === id)) return false;
    commit(
      {
        ...catalog,
        menus: catalog.menus.map((item) => (item.id === id ? { ...menu, id } : item)),
      },
      "Perubahan menu disimpan.",
    );
    return true;
  }

  function updateStock(menuId: string, locationId: string, quantity: number) {
    if (!Number.isSafeInteger(quantity) || quantity < 0) return;
    commit({
      ...catalog,
      menus: catalog.menus.map((item) =>
        item.id === menuId
          ? {
              ...item,
              stockByLocation: { ...item.stockByLocation, [locationId]: quantity },
            }
          : item,
      ),
    });
  }

  return (
    <MenuCatalogContext.Provider
      value={{
        ...catalog,
        ready,
        notice,
        storageWarning,
        addCategory,
        addLocation,
        addMenu,
        updateMenu,
        updateStock,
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
