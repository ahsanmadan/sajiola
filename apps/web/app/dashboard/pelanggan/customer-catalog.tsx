"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type CustomerAddress = {
  firstName: string;
  lastName: string;
  company: string;
  address: string;
  apartment: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
  phone: string;
};

export type CustomerMarketingConsent = {
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
};

export type CustomerTaxSetting =
  | "Pungut pajak"
  | "Pungut pajak kecuali jika ada pengecualian"
  | "Jangan pungut pajak";

export type CustomerRecord = {
  id: string;
  firstName: string;
  lastName: string;
  language: "Indonesia";
  email: string;
  phone: string;
  phoneCountryCode: string;
  marketingConsent: CustomerMarketingConsent;
  primaryAddress: CustomerAddress | null;
  taxSetting: CustomerTaxSetting;
  note: string;
  tags: string[];
  source: "Manual" | "Online";
  createdAt: string;
};

export type CustomerFields = Omit<CustomerRecord, "id" | "source" | "createdAt">;
export type CustomerContactFields = Pick<
  CustomerFields,
  "firstName" | "lastName" | "email" | "phone" | "phoneCountryCode"
>;

export function isValidCustomerPhone(value: string) {
  const phone = value.trim();
  const digits = phone.replace(/\D/g, "").length;
  return !phone || (/^\+?[0-9().\s-]{7,40}$/.test(phone) && digits >= 7 && digits <= 15);
}

type CustomerCatalogContextValue = {
  customers: CustomerRecord[];
  ready: boolean;
  storageWarning: string;
  addCustomer: (fields: CustomerFields) => CustomerRecord | null;
  updateCustomer: (id: string, fields: CustomerFields) => boolean;
};

const storageKey = "sajiola-customers-v1";
const taxSettings = new Set<CustomerTaxSetting>([
  "Pungut pajak",
  "Pungut pajak kecuali jika ada pengecualian",
  "Jangan pungut pajak",
]);
const initialCustomers: CustomerRecord[] = [];
const CustomerCatalogContext = createContext<CustomerCatalogContextValue | null>(null);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isText(value: unknown, maximum: number): value is string {
  return typeof value === "string" && value.length <= maximum;
}

function isMarketingConsent(value: unknown): value is CustomerMarketingConsent {
  return (
    isRecord(value) &&
    typeof value.email === "boolean" &&
    typeof value.sms === "boolean" &&
    typeof value.whatsapp === "boolean"
  );
}

function readAddress(value: unknown): CustomerAddress | null | undefined {
  if (value === null) return null;
  if (
    !isRecord(value) ||
    !isText(value.firstName, 80) ||
    !isText(value.lastName, 80) ||
    !isText(value.company, 120) ||
    !isText(value.address, 200) ||
    !isText(value.apartment, 120) ||
    !isText(value.city, 100) ||
    !isText(value.province, 100) ||
    !isText(value.postalCode, 24) ||
    !isText(value.country, 80) ||
    !isText(value.phone, 40) ||
    !isValidCustomerPhone(value.phone)
  ) {
    return undefined;
  }
  return {
    firstName: value.firstName,
    lastName: value.lastName,
    company: value.company,
    address: value.address,
    apartment: value.apartment,
    city: value.city,
    province: value.province,
    postalCode: value.postalCode,
    country: value.country,
    phone: value.phone,
  };
}

function readCustomer(value: unknown): CustomerRecord | null {
  if (!isRecord(value)) return null;
  const address = readAddress(value.primaryAddress);
  if (
    typeof value.id !== "string" ||
    !value.id ||
    !isText(value.firstName, 80) ||
    !isText(value.lastName, 80) ||
    !(value.firstName.trim() || value.lastName.trim()) ||
    value.language !== "Indonesia" ||
    !isText(value.email, 254) ||
    (value.email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email.trim())) ||
    !isText(value.phone, 40) ||
    !isValidCustomerPhone(value.phone) ||
    !isText(value.phoneCountryCode, 8) ||
    !/^\+\d{1,4}$/.test(value.phoneCountryCode) ||
    !isMarketingConsent(value.marketingConsent) ||
    address === undefined ||
    typeof value.taxSetting !== "string" ||
    !taxSettings.has(value.taxSetting as CustomerTaxSetting) ||
    !isText(value.note, 2000) ||
    !Array.isArray(value.tags) ||
    value.tags.length > 30 ||
    value.tags.some((tag) => !isText(tag, 80) || !tag.trim()) ||
    value.source !== "Manual" ||
    typeof value.createdAt !== "string" ||
    !Number.isFinite(Date.parse(value.createdAt))
  ) {
    return null;
  }
  return {
    id: value.id,
    firstName: value.firstName.trim(),
    lastName: value.lastName.trim(),
    language: "Indonesia",
    email: value.email.trim(),
    phone: value.phone.trim(),
    phoneCountryCode: value.phoneCountryCode,
    marketingConsent: value.marketingConsent,
    primaryAddress: address,
    taxSetting: value.taxSetting as CustomerTaxSetting,
    note: value.note,
    tags: value.tags.map((tag) => tag.trim()),
    source: value.source,
    createdAt: value.createdAt,
  };
}

function readCustomers() {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return { customers: initialCustomers, writable: true, warning: "" };
    const value: unknown = JSON.parse(raw);
    if (
      !Array.isArray(value) ||
      value.length > 5000 ||
      value.some((item) => readCustomer(item) === null)
    ) {
      return {
        customers: initialCustomers,
        writable: false,
        warning: "Data pelanggan lokal tidak dapat dibaca. Perubahan hanya berlaku selama halaman terbuka.",
      };
    }
    const customers = value.map(readCustomer) as CustomerRecord[];
    if (new Set(customers.map((customer) => customer.id)).size !== customers.length) {
      return {
        customers: initialCustomers,
        writable: false,
        warning: "Data pelanggan lokal memiliki ID duplikat. Perubahan hanya berlaku selama halaman terbuka.",
      };
    }
    return { customers, writable: true, warning: "" };
  } catch {
    return {
      customers: initialCustomers,
      writable: false,
      warning: "Penyimpanan pelanggan lokal tidak tersedia. Perubahan hanya berlaku selama halaman terbuka.",
    };
  }
}

export function CustomerCatalogProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState(initialCustomers);
  const [ready, setReady] = useState(false);
  const [canWrite, setCanWrite] = useState(false);
  const [storageWarning, setStorageWarning] = useState("");

  useEffect(() => {
    const result = readCustomers();
    setCustomers(result.customers);
    setCanWrite(result.writable);
    setStorageWarning(result.warning);
    setReady(true);
  }, []);

  // Selama hanya tersimpan di memori, daftar di sini tidak diganti supaya isinya tidak hilang.
  useEffect(() => {
    if (!canWrite) return;
    function dariTabLain(event: StorageEvent) {
      if (event.key !== storageKey && event.key !== null) return;
      const result = readCustomers();
      if (result.writable) {
        setCustomers(result.customers);
        return;
      }
      setCanWrite(false);
      setStorageWarning(result.warning);
    }
    window.addEventListener("storage", dariTabLain);
    return () => window.removeEventListener("storage", dariTabLain);
  }, [canWrite]);

  /** Dibaca ulang tepat sebelum menulis, supaya perubahan dari tab lain tidak tertimpa. */
  function readLatest() {
    if (!canWrite) return { customers, writable: false };
    const result = readCustomers();
    if (result.writable) return result;
    setCanWrite(false);
    setStorageWarning(result.warning);
    return { customers, writable: false };
  }

  function commit(next: CustomerRecord[], writable: boolean) {
    setCustomers(next);
    if (!writable) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setCanWrite(false);
      setStorageWarning(
        "Penyimpanan browser penuh atau tidak tersedia. Perubahan pelanggan hanya tersimpan selama halaman terbuka.",
      );
    }
  }

  function addCustomer(fields: CustomerFields) {
    if (!ready) return null;
    const record = readCustomer({
      ...fields,
      id: crypto.randomUUID(),
      source: "Manual",
      createdAt: new Date().toISOString(),
    });
    if (!record) return null;
    const latest = readLatest();
    commit([...latest.customers, record], latest.writable);
    return record;
  }

  function updateCustomer(id: string, fields: CustomerFields) {
    if (!ready) return false;
    const latest = readLatest();
    const existing = latest.customers.find((customer) => customer.id === id);
    if (!existing) return false;
    const updated = readCustomer({
      ...fields,
      id,
      source: existing.source,
      createdAt: existing.createdAt,
    });
    if (!updated) return false;
    // shortcut: dua tab mengubah orang yang sama, yang terakhir menyimpan menang, gabungkan per isian setelah ada server.
    commit(
      latest.customers.map((customer) => (customer.id === id ? updated : customer)),
      latest.writable,
    );
    return true;
  }

  return (
    <CustomerCatalogContext.Provider
      value={{ customers, ready, storageWarning, addCustomer, updateCustomer }}
    >
      {children}
    </CustomerCatalogContext.Provider>
  );
}

export function useCustomerCatalog() {
  const context = useContext(CustomerCatalogContext);
  if (!context) {
    throw new Error("useCustomerCatalog harus dipakai di dalam CustomerCatalogProvider.");
  }
  return context;
}
