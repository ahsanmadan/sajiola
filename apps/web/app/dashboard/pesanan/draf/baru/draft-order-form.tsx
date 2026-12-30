"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { X } from "@phosphor-icons/react/ssr";
import {
  Globe02Icon,
  HierarchyIcon,
  InformationCircleIcon,
  NoteEditIcon,
  PencilEdit01Icon,
  RiceBowl01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Dialog } from "@/components/animate-ui/dialog";
import { PageTransitionShared } from "@/components/animate-ui/components/page-transition";
import { DashboardSelect } from "../../../components/dashboard-select";
import { DashboardPageHeading } from "../../../components/dashboard-page-heading";
import Link from "next/link";
import { useMenuCatalog, type MenuRecord, type MenuVariant } from "../../../menu/menu-catalog";
import { formatRupiah } from "../../../menu/menu-utils";
import { CustomerContactFields as CustomerContactForm } from "../../../pelanggan/customer-contact-fields";
import {
  isValidCustomerPhone,
  useCustomerCatalog,
  type CustomerContactFields,
  type CustomerFields,
  type CustomerRecord,
} from "../../../pelanggan/customer-catalog";

type DraftItem = {
  id: string;
  brand: string;
  title: string;
  price: number;
  quantity: number;
  image?: string;
  taxable?: boolean;
  physical?: boolean;
  weight?: number;
  weightUnit?: CustomItem["weightUnit"];
  menuId?: string;
  variantId?: string;
  inventoryTracked?: boolean;
  continueSellingWhenOutOfStock?: boolean;
  stockLimit?: number;
};

type DialogName =
  | "menu"
  | "custom"
  | "note"
  | "customer"
  | "tags"
  | "discount"
  | "shipping"
  | "tax"
  | null;

type CustomItem = {
  title: string;
  price: string;
  quantity: number;
  taxable: boolean;
  physical: boolean;
  weight: string;
  weightUnit: "g" | "kg" | "lb" | "oz";
};

const cardRadiusClassName =
  "rounded-[var(--s-section-border-radius-p100,var(--p-border-radius-container,1.25rem))]";
const fieldClassName =
  "h-[34px] w-full rounded-[10px] border border-[#d8d8d8] bg-white px-2.5 text-[13px] text-[#555] shadow-[0_1px_2px_rgba(0,0,0,0.06)]";
const pillButtonClassName =
  "inline-flex h-7 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#ebebeb] px-3 text-xs leading-4 font-medium text-[#1a1a1a]";
const secondaryButtonClassName =
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-full border border-line bg-white px-3 text-sm font-medium text-ink transition-colors hover:bg-[#f5f5f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none";
const primaryButtonClassName =
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-full bg-[#101010] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:bg-[#d8d8d8] disabled:text-[#777] motion-reduce:transition-none";
const modalFieldClassName =
  "h-10 w-full rounded-[10px] border border-[#d8d8d8] bg-white px-3 text-sm text-ink outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/10";
const emptyCustomerContact: CustomerContactFields = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  phoneCountryCode: "+62",
};

function customerDisplayName(customer: Pick<CustomerRecord, "firstName" | "lastName">) {
  return `${customer.firstName} ${customer.lastName}`.trim();
}

function menuSelectionId(menuId: string, variantId?: string) {
  return variantId ? `${menuId}::${variantId}` : menuId;
}

function menuStock(menu: MenuRecord, variant: MenuVariant | undefined, locationId: string) {
  return variant
    ? variant.stockByLocation[locationId] ?? 0
    : menu.stockByLocation[locationId] ?? 0;
}

function ChevronPair() {
  return (
    <svg
      aria-hidden="true"
      className="size-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      viewBox="0 0 16 16"
    >
      <path d="m4.5 6 3.5-3.5L11.5 6M4.5 10l3.5 3.5 3.5-3.5" />
    </svg>
  );
}

export function DraftOrderForm() {
  const { categories, locations, menus, ready: katalogSiap } = useMenuCatalog();
  const {
    customers,
    ready: customersReady,
    storageWarning: customerStorageWarning,
    addCustomer,
  } = useCustomerCatalog();
  const [dialog, setDialog] = useState<DialogName>(null);
  const [searchMenu, setSearchMenu] = useState("");
  const [searchMode, setSearchMode] = useState("Semua");
  const [filterOpen, setFilterOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("Semua");
  const [menuDipilih, setMenuDipilih] = useState<string[]>([]);
  const [locationId, setLocationId] = useState("");
  const [deliveryArea, setDeliveryArea] = useState("");
  const searchMenuRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<DraftItem[]>([]);
  const [customItem, setCustomItem] = useState<CustomItem>({
    title: "",
    price: "",
    quantity: 1,
    taxable: true,
    physical: true,
    weight: "0",
    weightUnit: "kg",
  });
  const [note, setNote] = useState("");
  const [noteDraft, setNoteDraft] = useState("");
  const [customerOpen, setCustomerOpen] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [newCustomer, setNewCustomer] = useState<CustomerContactFields>(emptyCustomerContact);
  const [newCustomerErrors, setNewCustomerErrors] = useState<
    Partial<Record<keyof CustomerContactFields, string>>
  >({});
  const [customerFormError, setCustomerFormError] = useState("");
  const [knownTags, setKnownTags] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [tagSearch, setTagSearch] = useState("");
  const [tagSort, setTagSort] = useState("Sering digunakan");
  const [discountDraft, setDiscountDraft] = useState("");
  const [discount, setDiscount] = useState(0);
  const [shippingDraft, setShippingDraft] = useState("");
  const [shipping, setShipping] = useState(0);
  const [taxDraft, setTaxDraft] = useState(false);
  const [taxApplied, setTaxApplied] = useState(false);

  useEffect(() => {
    if (!katalogSiap || locations.length === 0) return;
    if (!locations.some((location) => location.id === locationId)) {
      setLocationId(locations.find((location) => location.isPrimary)?.id ?? locations[0].id);
    }
  }, [katalogSiap, locationId, locations]);

  const deliveryAreaOptions = Array.from(
    new Map(
      menus
        .filter((menu) => menu.status !== "Draf" && menu.physical)
        .flatMap((menu) => menu.deliveryAreas)
        .map((area) => [area.toLocaleLowerCase("id-ID"), area] as const),
    ).values(),
  );
  const normalizedSearch = searchMenu.trim().toLocaleLowerCase("id-ID");
  const normalizedCustomerSearch = customerSearch.trim().toLocaleLowerCase("id-ID");
  const filteredCustomers = customers.filter((customer) =>
    `${customerDisplayName(customer)} ${customer.email} ${customer.phone} ${customer.tags.join(" ")}`
      .toLocaleLowerCase("id-ID")
      .includes(normalizedCustomerSearch),
  );
  const selectedCustomer = customers.find((customer) => customer.id === selectedCustomerId);
  const menuFiltered = menus.filter((menu) => {
    if (menu.status === "Draf") return false;
    const categoryName =
      categories.find((category) => category.id === menu.categoryId)?.name ?? "";
    const searchText =
      searchMode === "Kode menu"
        ? `${menu.id} ${menu.sku} ${menu.barcodes.map((barcode) => barcode.value).join(" ")}`
        : searchMode === "Nama menu"
          ? `${categoryName} ${menu.name}`
          : `${categoryName} ${menu.name} ${menu.id} ${menu.service} ${menu.sku} ${menu.barcodes.map((barcode) => barcode.value).join(" ")} ${menu.variants.map((variant) => variant.label).join(" ")}`;
    const cocokPencarian = searchText
      .toLocaleLowerCase("id-ID")
      .includes(normalizedSearch);
    const cocokKategori =
      categoryFilter === "Semua" || categoryName === categoryFilter;
    return cocokPencarian && cocokKategori;
  });

  // shortcut: the preview has no tax rates or carrier tariffs, so it does not calculate either.
  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const total = Math.max(0, subtotal - discount + shipping);
  const hasTaxableItems = items.some((item) => item.taxable === true);
  const selectedTagText = selectedTags.join(", ");

  function menuAreaAvailable(menu: MenuRecord) {
    return (
      !menu.physical ||
      menu.deliveryAreas.length === 0 ||
      (deliveryArea !== "" &&
        menu.deliveryAreas.some(
          (area) => area.toLocaleLowerCase("id-ID") === deliveryArea.toLocaleLowerCase("id-ID"),
        ))
    );
  }

  function canChooseMenu(menu: MenuRecord, variant?: MenuVariant) {
    const areaAllowed = menuAreaAvailable(menu);
    const originAllowed = !menu.originLocationId || menu.originLocationId === locationId;
    const available = menuStock(menu, variant, locationId);
    const stockAllowed =
      !menu.inventoryTracked ||
      menu.continueSellingWhenOutOfStock ||
      available > 0;
    return areaAllowed && originAllowed && stockAllowed;
  }

  function canIncrease(item: DraftItem) {
    return (
      !item.inventoryTracked ||
      item.continueSellingWhenOutOfStock ||
      (item.stockLimit ?? 0) > item.quantity
    );
  }

  function bukaPickerMenu() {
    setSearchMenu("");
    setSearchMode("Semua");
    setCategoryFilter("Semua");
    setFilterOpen(false);
    setMenuDipilih([]);
    setDialog("menu");
  }

  function toggleMenu(id: string) {
    setMenuDipilih((current) =>
      current.includes(id)
        ? current.filter((menuId) => menuId !== id)
        : [...current, id],
    );
  }

  function tambahkanMenu() {
    const chosen = menus.flatMap((menu) => {
      if (menu.status === "Draf") return [];
      const variants: (MenuVariant | undefined)[] = menu.variants.length
        ? menu.variants
        : [undefined];
      return variants
        .filter((variant) => {
          const id = menuSelectionId(menu.id, variant?.id);
          return menuDipilih.includes(id) && canChooseMenu(menu, variant);
        })
        .map((variant) => ({ menu, variant }));
    });
    setItems((current) => {
      const next = [...current];
      for (const { menu, variant } of chosen) {
        const id = menuSelectionId(menu.id, variant?.id);
        const stockLimit = menuStock(menu, variant, locationId);
        const categoryName =
          categories.find((category) => category.id === menu.categoryId)?.name ??
          menu.service;
        const existingIndex = next.findIndex((item) => item.id === id);
        if (existingIndex !== -1) {
          if (
            menu.inventoryTracked &&
            !menu.continueSellingWhenOutOfStock &&
            next[existingIndex].quantity + 1 > stockLimit
          ) {
            continue;
          }
          next[existingIndex] = {
            ...next[existingIndex],
            quantity: next[existingIndex].quantity + 1,
          };
        } else {
          next.push({
            id,
            menuId: menu.id,
            ...(variant ? { variantId: variant.id } : {}),
            brand: categoryName,
            title: variant ? `${menu.name} · ${variant.label}` : menu.name,
            price: variant?.price ?? menu.price,
            quantity: 1,
            image: menu.imageDataUrl,
            taxable: menu.taxable,
            physical: menu.physical,
            weight: menu.weight,
            weightUnit: menu.weightUnit,
            inventoryTracked: menu.inventoryTracked,
            continueSellingWhenOutOfStock: menu.continueSellingWhenOutOfStock,
            stockLimit,
          });
        }
      }
      return next;
    });
    setDialog(null);
  }

  function ubahJumlah(id: string, delta: number) {
    setItems((current) =>
      current
        .map((item) => {
          if (item.id !== id) return item;
          const quantity = item.quantity + delta;
          if (quantity > item.quantity && !canIncrease(item)) return item;
          return { ...item, quantity };
        })
        .filter((item) => item.quantity > 0),
    );
  }

  function tambahkanItemKhusus() {
    const price = Number(customItem.price);
    if (!customItem.title.trim() || !Number.isFinite(price) || price <= 0) return;
    setItems((current) => [
      ...current,
      {
        id: `custom-${Date.now()}`,
        brand: "Item khusus",
        title: customItem.title.trim(),
        price,
        quantity: Math.max(1, customItem.quantity),
        taxable: customItem.taxable,
        physical: customItem.physical,
        weight: Number(customItem.weight) || 0,
        weightUnit: customItem.weightUnit,
      },
    ]);
    setCustomItem({
      title: "",
      price: "",
      quantity: 1,
      taxable: true,
      physical: true,
      weight: "0",
      weightUnit: "kg",
    });
    setDialog(null);
  }

  function updateNewCustomer(field: keyof CustomerContactFields, value: string) {
    setNewCustomer((current) => ({ ...current, [field]: value }));
    setNewCustomerErrors((current) => ({ ...current, [field]: "" }));
    setCustomerFormError("");
  }

  function simpanPelangganDraf() {
    const nextErrors: Partial<Record<keyof CustomerContactFields, string>> = {};
    if (!newCustomer.firstName.trim() && !newCustomer.lastName.trim()) {
      nextErrors.firstName = "Masukkan nama pelanggan.";
    }
    if (newCustomer.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newCustomer.email.trim())) {
      nextErrors.email = "Masukkan alamat email yang valid.";
    }
    if (!isValidCustomerPhone(newCustomer.phone)) {
      nextErrors.phone = "Masukkan nomor telepon yang valid.";
    }
    setNewCustomerErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const firstInvalid = Object.keys(nextErrors)[0];
      const fieldId =
        firstInvalid === "firstName"
          ? "draft-customer-first-name"
          : firstInvalid === "lastName"
            ? "draft-customer-last-name"
            : `draft-customer-${firstInvalid}`;
      document.getElementById(fieldId)?.focus();
      return;
    }

    const customerFields: CustomerFields = {
      ...newCustomer,
      firstName: newCustomer.firstName.trim(),
      lastName: newCustomer.lastName.trim(),
      email: newCustomer.email.trim(),
      phone: newCustomer.phone.trim(),
      language: "Indonesia",
      marketingConsent: { email: false, sms: false, whatsapp: false },
      primaryAddress: null,
      taxSetting: "Pungut pajak",
      note: "",
      tags: [],
    };
    const customer = addCustomer(customerFields);
    if (!customer) {
      setCustomerFormError("Pelanggan tidak dapat disimpan. Periksa kembali data kontak.");
      return;
    }
    setSelectedCustomerId(customer.id);
    setCustomerSearch("");
    setNewCustomer(emptyCustomerContact);
    setNewCustomerErrors({});
    setCustomerFormError("");
    setDialog(null);
  }

  function tambahTag() {
    const normalized = tagSearch.trim();
    if (!normalized) return;
    setKnownTags((current) =>
      current.includes(normalized) ? current : [...current, normalized],
    );
    setSelectedTags((current) =>
      current.includes(normalized) ? current : [...current, normalized],
    );
    setTagSearch("");
  }

  const filteredTags = knownTags
    .filter((tag) =>
      tag
        .toLocaleLowerCase("id-ID")
        .includes(tagSearch.trim().toLocaleLowerCase("id-ID")),
    )
    .sort((first, second) =>
      tagSort === "Menurut abjad" ? first.localeCompare(second, "id-ID") : 0,
    );

  return (
    <>
      <div className="px-5 py-8 sm:px-4 sm:pt-3 sm:pb-8">
        <div className="flex h-7 items-center gap-2">
          <Link
            aria-label="Kembali ke daftar draf"
            className="group/back relative grid size-7 shrink-0 place-items-center rounded-full bg-white text-[#101010] shadow-[0_0_0_1px_rgba(0,0,0,0.07),0_2px_20px_rgba(0,0,0,0.03),0_5px_20px_rgba(0,0,0,0.03),0_8px_60px_rgba(0,0,0,0.03)] transition-[background-color,box-shadow] duration-0 ease-[cubic-bezier(0.2,0.8,0,1)] hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
            href="/dashboard/pesanan/draf"
            transitionTypes={["nav-back"]}
          >
            <svg
              aria-hidden="true"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              viewBox="0 0 24 24"
            >
              <path d="m15 6-6 6 6 6" />
            </svg>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[calc(100%+2px)] left-1/2 z-50 flex h-7 min-w-10 -translate-x-1/2 items-center justify-center rounded-lg bg-[#101010] px-2 text-xs font-medium leading-4 text-white opacity-0 shadow-md transition-opacity duration-75 group-hover/back:opacity-100 motion-reduce:transition-none"
            >
              Draf
            </span>
          </Link>
          <Link
            className="inline-flex h-7 items-center gap-1 rounded-full px-1 text-sm leading-5 text-[#4a4a4a] no-underline transition-colors duration-100 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:font-semibold hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
            href="/dashboard/pesanan/draf"
            transitionTypes={["nav-back"]}
          >
            <PageTransitionShared
              className="relative grid size-4 shrink-0 place-items-center"
              name="draft-order-mark"
            >
              <HugeiconsIcon
                aria-hidden="true"
                color="currentColor"
                icon={NoteEditIcon}
                size={16}
                strokeWidth={1.5}
              />
            </PageTransitionShared>
            <span>Draf</span>
          </Link>
        </div>

        <div className="relative mx-auto mt-5 w-full max-w-[70.5rem]">
          <header>
            <DashboardPageHeading
              icon={null}
              size="large"
              title="Buat pesanan"
            />
          </header>

          <p className="sr-only" id="pratinjau-draf" role="note">
            Semua perubahan pada halaman ini hanya pratinjau dan tidak dikirim
            ke Shopify atau disimpan ke server.
          </p>

          <div className="mt-3 w-full lg:w-[47.5rem]">
            <div className="grid gap-9">
              <section aria-labelledby="menu-draf-title" className="grid gap-3">
                <h2
                  className="text-sm font-medium leading-6 text-ink"
                  id="menu-draf-title"
                >
                  Menu
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs text-muted" htmlFor="draft-fulfillment-location">
                    Lokasi pemenuhan
                    <DashboardSelect
                      className="mt-1 w-full"
                      disabled={items.length > 0 || locations.length === 0}
                      height={32}
                      id="draft-fulfillment-location"
                      label="Lokasi pemenuhan"
                      onChange={setLocationId}
                      options={locations.map((location) => ({
                        value: location.id,
                        label: location.name,
                      }))}
                      value={locationId}
                    />
                  </label>
                  {deliveryAreaOptions.length ? (
                    <label className="text-xs text-muted" htmlFor="draft-delivery-area">
                      Area pengantaran
                      <DashboardSelect
                        className="mt-1 w-full"
                        disabled={items.length > 0}
                        height={32}
                        id="draft-delivery-area"
                        label="Area pengantaran"
                        onChange={setDeliveryArea}
                        options={[
                          { value: "", label: "Pilih area" },
                          ...deliveryAreaOptions.map((area) => ({
                            value: area,
                            label: area,
                          })),
                        ]}
                        value={deliveryArea}
                      />
                    </label>
                  ) : null}
                </div>
                {items.length > 0 ? (
                  <p className="-mt-2 text-xs text-muted">
                    Kosongkan daftar menu sebelum mengganti lokasi atau area.
                  </p>
                ) : null}
                {items.length === 0 ? (
                  <div
                    className={`flex flex-wrap justify-center gap-2 ${cardRadiusClassName} border border-dashed border-line bg-white px-4 py-4`}
                  >
                    <button
                      aria-describedby="pratinjau-draf"
                      className={pillButtonClassName}
                      onClick={bukaPickerMenu}
                      type="button"
                    >
                      <span aria-hidden="true">+</span>
                      Menu
                    </button>
                    <button
                      aria-describedby="pratinjau-draf"
                      className={pillButtonClassName}
                      onClick={() => setDialog("custom")}
                      type="button"
                    >
                      <span aria-hidden="true">+</span>
                      Item khusus
                    </button>
                  </div>
                ) : (
                  <div
                    className={`${cardRadiusClassName} overflow-hidden border border-line bg-white`}
                  >
                    <div className="divide-y divide-line">
                      {items.map((item) => (
                        <div
                          className="flex items-center gap-3 px-3 py-2.5"
                          key={item.id}
                        >
                          {item.image ? (
                            <Image
                              alt=""
                              className="size-12 shrink-0 rounded-md object-cover"
                              height={48}
                              src={item.image}
                              width={48}
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="grid size-12 shrink-0 place-items-center rounded-md bg-[#f1f1f1] text-xs text-muted"
                            >
                              Item
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13px] font-medium text-ink">
                              {item.brand}
                            </p>
                            <p className="truncate text-sm text-ink">
                              {item.title}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              aria-label={`Kurangi kuantitas ${item.title}`}
                              className="grid size-7 cursor-pointer place-items-center rounded-full border border-line text-sm hover:bg-[#f4f4f4]"
                              onClick={() => ubahJumlah(item.id, -1)}
                              type="button"
                            >
                              −
                            </button>
                            <span className="w-5 text-center text-sm">
                              {item.quantity}
                            </span>
                            <button
                              aria-label={`Tambah kuantitas ${item.title}`}
                              className="grid size-7 cursor-pointer place-items-center rounded-full border border-line text-sm hover:bg-[#f4f4f4] disabled:cursor-not-allowed disabled:opacity-40"
                              disabled={!canIncrease(item)}
                              onClick={() => ubahJumlah(item.id, 1)}
                              type="button"
                            >
                              +
                            </button>
                          </div>
                          <span className="min-w-[92px] text-right text-sm text-ink">
                            {formatRupiah(item.price * item.quantity)}
                          </span>
                          <button
                            aria-label={`Hapus ${item.title}`}
                            className="grid size-7 cursor-pointer place-items-center rounded-full text-lg text-muted hover:bg-[#f1f1f1] hover:text-ink"
                            onClick={() =>
                              setItems((current) =>
                                current.filter((currentItem) => currentItem.id !== item.id),
                              )
                            }
                            type="button"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex flex-wrap justify-center gap-2 border-t border-line px-4 py-3">
                      <button
                        aria-describedby="pratinjau-draf"
                        className={pillButtonClassName}
                        onClick={bukaPickerMenu}
                        type="button"
                      >
                        <span aria-hidden="true">+</span>
                        Menu
                      </button>
                      <button
                        aria-describedby="pratinjau-draf"
                        className={pillButtonClassName}
                        onClick={() => setDialog("custom")}
                        type="button"
                      >
                        <span aria-hidden="true">+</span>
                        Item khusus
                      </button>
                    </div>
                  </div>
                )}
              </section>

              <section
                aria-labelledby="pembayaran-draf-title"
                className="grid gap-3"
              >
                <h2
                  className="text-sm font-semibold text-ink"
                  id="pembayaran-draf-title"
                >
                  Pembayaran
                </h2>
                <div
                  className={`${cardRadiusClassName} overflow-hidden border border-line bg-white shadow-[0_2px_10px_rgba(0,0,0,0.05)]`}
                >
                  <div className="p-4">
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="text-muted">Subtotal</span>
                        <span className="text-ink">{formatRupiah(subtotal, subtotal === 0 ? 2 : 0)}</span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <button
                          aria-describedby="pratinjau-draf"
                          className="cursor-pointer text-left text-[#a6a6a6]"
                          onClick={() => {
                            setDiscountDraft(discount ? String(discount) : "");
                            setDialog("discount");
                          }}
                          type="button"
                        >
                          {discount ? "Diskon" : "Tambahkan diskon"}
                        </button>
                        <span className="text-muted">
                          {discount ? `− ${formatRupiah(discount)}` : formatRupiah(0, 2)}
                        </span>
                      </div>
                      <div className="flex justify-between gap-4">
                        <button
                          aria-describedby="pratinjau-draf"
                          className="max-w-52 cursor-pointer text-left text-[#a6a6a6]"
                          onClick={() => {
                            setShippingDraft(shipping ? String(shipping) : "");
                            setDialog("shipping");
                          }}
                          type="button"
                        >
                          {shipping ? "Pengiriman" : "Tambahkan pengiriman atau pengantaran"}
                        </button>
                        <span className="text-muted">
                          {shipping ? formatRupiah(shipping) : formatRupiah(0, 2)}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <button
                          aria-describedby="pratinjau-draf"
                          className="inline-flex cursor-pointer items-center gap-1.5 text-left text-muted"
                          onClick={() => {
                            setTaxDraft(taxApplied);
                            setDialog("tax");
                          }}
                          type="button"
                        >
                          Estimasi pajak
                          <HugeiconsIcon
                            aria-hidden="true"
                            color="currentColor"
                            icon={InformationCircleIcon}
                            size={16}
                            strokeWidth={1.5}
                          />
                        </button>
                        <span className="text-muted">
                          {taxApplied
                            ? hasTaxableItems
                              ? "Belum dihitung"
                              : "Tidak ada item kena pajak"
                            : "Tidak diterapkan"}
                        </span>
                      </div>
                      <div className="flex justify-between gap-4 border-t border-line pt-3 font-semibold">
                        <span className="text-ink">Total</span>
                        <span className="text-ink">
                          {formatRupiah(total, total === 0 ? 2 : 0)} IDR
                        </span>
                      </div>
                    </div>
                  </div>
                  {items.length === 0 ? (
                    <p className="border-t border-line bg-[#f7f7f7] px-4 py-4 text-sm leading-5 text-ink">
                      Tambahkan menu untuk menghitung total dan melihat opsi
                      pembayaran
                    </p>
                  ) : null}
                </div>
              </section>
            </div>
          </div>

          <aside
            aria-label="Detail draf pesanan"
            className="grid gap-0 lg:absolute lg:top-[-2px] lg:right-[40px] lg:w-[17.5rem]"
          >
            <section className="border-b border-line pb-4">
              <h2 className="text-sm font-semibold leading-5 text-ink">
                Detail kontak
              </h2>
              <div className="relative">
                <button
                  aria-describedby="pratinjau-draf"
                  aria-expanded={customerOpen}
                  aria-controls="draft-customer-picker"
                  className={`${fieldClassName} mt-3 inline-flex cursor-pointer items-center justify-between gap-3 text-left`}
                  onClick={() => setCustomerOpen((open) => !open)}
                  type="button"
                >
                  <span>{selectedCustomer ? customerDisplayName(selectedCustomer) : "Cari atau buat pelanggan"}</span>
                  <ChevronPair />
                </button>
                {customerOpen ? (
                  <div
                    aria-label="Pelanggan"
                    className="absolute top-[calc(100%+6px)] left-0 z-20 w-full overflow-hidden rounded-xl border border-[#dedede] bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)]"
                    id="draft-customer-picker"
                    role="region"
                  >
                    <label className="sr-only" htmlFor="cari-pelanggan-draf">
                      Cari atau buat pelanggan
                    </label>
                    <input
                      autoComplete="off"
                      className="h-10 w-full border-b border-line px-3 text-sm outline-none focus:ring-2 focus:ring-inset focus:ring-[#111]/15"
                      id="cari-pelanggan-draf"
                      onChange={(event) => setCustomerSearch(event.target.value)}
                      placeholder="Cari atau buat pelanggan"
                      value={customerSearch}
                    />
                    <div className="max-h-56 overflow-y-auto p-1.5">
                      {!customersReady ? (
                        <p className="px-2.5 py-3 text-center text-sm text-muted" role="status">
                          Memuat pelanggan…
                        </p>
                      ) : filteredCustomers.length ? (
                        <ul aria-label="Hasil pencarian pelanggan" className="grid gap-0.5">
                          {filteredCustomers.map((customer) => (
                            <li key={customer.id}>
                              <button
                                aria-current={selectedCustomerId === customer.id ? "true" : undefined}
                                className="flex min-h-11 w-full cursor-pointer flex-col justify-center rounded-lg px-2.5 py-1.5 text-left hover:bg-[#f5f5f5] focus-visible:outline-2 focus-visible:outline-accent"
                                onClick={() => {
                                  setSelectedCustomerId(customer.id);
                                  setCustomerSearch("");
                                  setCustomerOpen(false);
                                }}
                                type="button"
                              >
                                <span className="text-sm font-medium text-ink">
                                  {customerDisplayName(customer)}
                                </span>
                                <span className="text-xs text-muted">
                                  {customer.email || customer.phone
                                    ? [customer.email, customer.phone].filter(Boolean).join(" · ")
                                    : "Manual"}
                                </span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="px-2.5 py-3 text-center text-sm text-muted" role="status">
                          {customerSearch.trim()
                            ? "Pelanggan tidak ditemukan."
                            : "Belum ada pelanggan tersimpan."}
                        </p>
                      )}
                    </div>
                    <button
                      className="flex h-10 w-full cursor-pointer items-center gap-2 border-t border-line px-3 text-left text-sm text-ink hover:bg-[#f7f7f7] disabled:cursor-not-allowed disabled:text-muted"
                      disabled={!customersReady}
                      onClick={() => {
                        setNewCustomer(emptyCustomerContact);
                        setNewCustomerErrors({});
                        setCustomerFormError("");
                        setCustomerOpen(false);
                        setDialog("customer");
                      }}
                      type="button"
                    >
                      <span aria-hidden="true">＋</span>
                      Buat pelanggan baru
                    </button>
                  </div>
                ) : null}
              </div>
            </section>

            <section className="border-b border-line py-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold leading-5 text-ink">
                  Catatan
                </h2>
                <button
                  aria-label={note ? "Ubah catatan" : "Tambahkan catatan"}
                  className="grid size-7 cursor-pointer place-items-center rounded-lg text-base leading-5 text-ink"
                  onClick={() => {
                    setNoteDraft(note);
                    setDialog("note");
                  }}
                  type="button"
                >
                  <span aria-hidden="true">+</span>
                </button>
              </div>
              {note ? (
                <p className="mt-2 whitespace-pre-wrap text-sm leading-5 text-muted">
                  {note}
                </p>
              ) : null}
            </section>

            <section className="border-b border-line pt-[22px] pb-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold leading-5 text-ink">
                  Pasar
                </h2>
                <HugeiconsIcon
                  aria-hidden="true"
                  color="currentColor"
                  icon={HierarchyIcon}
                  size={16}
                  strokeWidth={1.5}
                />
              </div>
              <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#ededed] px-2.5 py-0.5 text-[13px] text-[#555]">
                <HugeiconsIcon
                  aria-hidden="true"
                  color="currentColor"
                  icon={Globe02Icon}
                  size={16}
                  strokeWidth={1.5}
                />
                Indonesia
              </p>
              <span className="mt-2 block text-sm font-semibold leading-5 text-ink">
                Mata uang
              </span>
              <div className="mt-1">
                <DashboardSelect
                  label="Mata uang"
                  className="w-full"
                  height={34}
                  id="mata-uang-draf"
                  onChange={() => {}}
                  options={["Rupiah Indonesia (IDR Rp)"]}
                  value="Rupiah Indonesia (IDR Rp)"
                />
              </div>
            </section>

            <section className="pt-[23px]">
              <div className="flex items-center justify-between">
                <label
                  className="text-sm font-semibold leading-5 text-ink"
                  htmlFor="tag-draf"
                >
                  Tag
                </label>
                <button
                  aria-label="Kelola tag"
                  className="grid size-7 cursor-pointer place-items-center rounded-lg text-muted hover:text-ink"
                  onClick={() => {
                    setTagSearch("");
                    setDialog("tags");
                  }}
                  type="button"
                >
                  <HugeiconsIcon
                    aria-hidden="true"
                    color="currentColor"
                    icon={PencilEdit01Icon}
                    size={16}
                    strokeWidth={1.5}
                  />
                </button>
              </div>
              <input
                aria-describedby="pratinjau-draf"
                className={`${fieldClassName} mt-2.5`}
                id="tag-draf"
                onChange={(event) =>
                  setSelectedTags(
                    event.target.value
                      .split(",")
                      .map((tag) => tag.trim())
                      .filter(Boolean),
                  )
                }
                type="text"
                value={selectedTagText}
              />
            </section>
          </aside>
        </div>
      </div>

      {dialog === "menu" ? (
        <Dialog
          buka
          judul="Pilih menu"
          onTutup={() => setDialog(null)}
          footer={
            <div className="flex w-full items-center justify-between gap-3">
                <span className="rounded-full bg-[#f2f2f2] px-3 py-1.5 text-xs font-medium text-muted">
                {menuDipilih.length} menu dipilih
              </span>
              <div className="flex gap-2">
                <button
                  className={secondaryButtonClassName}
                  onClick={() => setDialog(null)}
                  type="button"
                >
                  Batal
                </button>
                <button
                  className={primaryButtonClassName}
                  disabled={menuDipilih.length === 0}
                  onClick={tambahkanMenu}
                  type="button"
                >
                  Tambahkan
                </button>
              </div>
            </div>
          }
        >
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_180px]">
              <label className="relative block">
                <span className="sr-only">Cari menu</span>
                <input
                  autoComplete="off"
                  className={`${modalFieldClassName} pl-9`}
                  onChange={(event) => setSearchMenu(event.target.value)}
                  placeholder="Cari menu"
                  ref={searchMenuRef}
                  value={searchMenu}
                />
                {searchMenu ? (
                  <button
                    aria-label="Hapus pencarian menu"
                    className="absolute top-1/2 right-3 grid size-6 -translate-y-1/2 place-items-center rounded-md text-muted hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:outline-accent"
                    onClick={() => {
                      setSearchMenu("");
                      searchMenuRef.current?.focus();
                    }}
                    type="button"
                  >
                    <X aria-hidden="true" size={14} />
                  </button>
                ) : null}
                <svg
                  aria-hidden="true"
                  className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.7"
                  viewBox="0 0 24 24"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>
              </label>
              <DashboardSelect
                label="Cari berdasarkan"
                className="w-full"
                height={40}
                id="mode-cari-menu"
                onChange={setSearchMode}
                options={["Semua", "Nama menu", "Kode menu"]}
                value={searchMode}
              />
            </div>
            <div>
              <button
                aria-expanded={filterOpen}
                className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-line px-2.5 text-xs text-ink hover:bg-[#f6f6f6]"
                onClick={() => setFilterOpen((open) => !open)}
                type="button"
              >
                Tambahkan filter <span aria-hidden="true">+</span>
              </button>
              {filterOpen ? (
                <div className="ml-2 inline-flex items-center gap-2 text-xs text-muted">
                  Kategori
                  <DashboardSelect
                    label="Kategori menu"
                    className="w-[160px]"
                    height={32}
                    id="kategori-menu-filter"
                    onChange={setCategoryFilter}
                    options={["Semua", ...categories.map((category) => category.name)]}
                    value={categoryFilter}
                  />
                </div>
              ) : null}
            </div>
            <div
              aria-busy={!katalogSiap}
              className="min-h-[280px] max-h-[44vh] overflow-y-auto border-t border-line pt-2"
            >
              {!katalogSiap ? (
                <div className="grid min-h-[270px] place-items-center" role="status">
                  <span className="size-9 animate-spin rounded-full border-2 border-[#d7d7d7] border-t-[#1a1a1a] motion-reduce:animate-none" />
                  <span className="sr-only">Memuat menu</span>
                  </div>
              ) : menus.every((menu) => menu.status === "Draf") ? (
                <div className="grid min-h-[270px] place-content-center justify-items-center gap-2 px-4 text-center">
                  <p className="text-sm font-medium text-ink">Belum ada menu yang bisa dipilih</p>
                  <p className="max-w-xs text-xs leading-4 text-muted">
                    Aktifkan menu atau tandai sebagai Tidak terdaftar agar bisa dipilih untuk draf ini.
                  </p>
                  <Link
                    className="mt-1 text-xs font-medium text-ink underline focus-visible:outline-2 focus-visible:outline-accent"
                    href="/dashboard/menu"
                  >
                    Buka Menu dan Porsi
                  </Link>
                </div>
              ) : menuFiltered.length === 0 ? (
                <div className="grid min-h-[270px] place-content-center justify-items-center gap-2 text-center">
                  <svg
                    aria-hidden="true"
                    className="size-5 text-muted"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    viewBox="0 0 24 24"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="m8 8 8 8" />
                  </svg>
                  <p className="text-sm font-medium text-ink">
                    Menu tidak ditemukan
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-line">
                  {menuFiltered.map((menu) => {
                    const categoryName =
                      categories.find((category) => category.id === menu.categoryId)
                        ?.name ?? menu.service;
                    const variants: (MenuVariant | undefined)[] = menu.variants.length
                      ? menu.variants
                      : [undefined];
                    return (
                      <div className="py-1" key={menu.id}>
                        <div className="px-2 pt-2 text-xs text-muted">
                          {categoryName} · {menu.service}
                        </div>
                        {variants.map((variant) => {
                          const selectionId = menuSelectionId(menu.id, variant?.id);
                          const checked = menuDipilih.includes(selectionId);
                          const available = menuStock(menu, variant, locationId);
                          const areaAllowed = menuAreaAvailable(menu);
                          const originAllowed =
                            !menu.originLocationId || menu.originLocationId === locationId;
                          const stockAllowed =
                            !menu.inventoryTracked ||
                            menu.continueSellingWhenOutOfStock ||
                            available > 0;
                          const enabled = areaAllowed && originAllowed && stockAllowed;
                          const unavailableReason = !areaAllowed
                            ? deliveryArea
                              ? "Tidak tersedia di area ini"
                              : "Pilih area pengantaran"
                            : !originAllowed
                              ? `Dapur asal: ${locations.find((location) => location.id === menu.originLocationId)?.name ?? "lain"}`
                              : !stockAllowed
                                ? "Stok habis"
                                : "";
                          return (
                            <label
                              className={`flex min-h-11 items-center gap-3 px-2 py-2 ${
                                checked ? "bg-[#f8f8f8]" : "bg-white"
                              } ${enabled ? "cursor-pointer" : "cursor-not-allowed opacity-55"}`}
                              key={selectionId}
                            >
                              <input
                                checked={checked}
                                className="size-4 accent-black"
                                disabled={!enabled}
                                onChange={() => toggleMenu(selectionId)}
                                type="checkbox"
                              />
                              {menu.imageDataUrl ? (
                                <Image alt="" className="size-10 shrink-0 rounded-md object-cover" height={40} src={menu.imageDataUrl} unoptimized width={40} />
                              ) : (
                                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-md bg-[#f5f5f5] text-muted">
                                  <HugeiconsIcon color="currentColor" icon={RiceBowl01Icon} size={18} strokeWidth={1.5} />
                                </span>
                              )}
                              <span className="min-w-0 flex-1">
                                {variant ? (
                                  <>
                                    <span className="block truncate text-sm font-medium text-ink">{menu.name}</span>
                                    <span className="block truncate text-xs text-muted">{menu.optionName}: {variant.label}</span>
                                  </>
                                ) : (
                                  <>
                                    <span className="block truncate text-sm font-medium text-ink">{menu.name}</span>
                                    <span className="block text-[11px] leading-4 text-muted">{menu.portionLabel}</span>
                                  </>
                                )}
                                {unavailableReason ? <span className="block text-[11px] text-[#a33535]">{unavailableReason}</span> : null}
                              </span>
                              <span className="shrink-0 text-right text-xs font-medium text-ink">
                                {formatRupiah(variant?.price ?? menu.price)}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </Dialog>
      ) : null}

      {dialog === "custom" ? (
        <Dialog
          buka
          judul="Tambahkan item khusus"
          onTutup={() => setDialog(null)}
          footer={
            <>
              <button
                className={secondaryButtonClassName}
                onClick={() => setDialog(null)}
                type="button"
              >
                Batal
              </button>
              <button
                className={primaryButtonClassName}
                disabled={
                  !customItem.title.trim() ||
                  !Number.isFinite(Number(customItem.price)) ||
                  Number(customItem.price) <= 0
                }
                onClick={tambahkanItemKhusus}
                type="button"
              >
                Tambahkan item
              </button>
            </>
          }
        >
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1.7fr)_minmax(0,0.9fr)_96px]">
            <label className="block text-[13px] font-medium text-ink">
              Nama item
              <input
                autoComplete="off"
                className={`${modalFieldClassName} mt-1.5`}
                onChange={(event) =>
                  setCustomItem((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                value={customItem.title}
              />
            </label>
            <label className="block text-[13px] font-medium text-ink">
              Harga
              <input
                className={`${modalFieldClassName} mt-1.5`}
                min="0"
                onChange={(event) =>
                  setCustomItem((current) => ({
                    ...current,
                    price: event.target.value,
                  }))
                }
                placeholder="0,00"
                type="number"
                value={customItem.price}
              />
            </label>
            <label className="block text-[13px] font-medium text-ink">
              Kuantitas
              <input
                className={`${modalFieldClassName} mt-1.5`}
                min="1"
                onChange={(event) =>
                  setCustomItem((current) => ({
                    ...current,
                    quantity: Math.max(1, Number(event.target.value) || 1),
                  }))
                }
                type="number"
                value={customItem.quantity}
              />
            </label>
          </div>
          <div className="mt-4 space-y-2.5 text-sm text-ink">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                checked={customItem.taxable}
                className="size-4 accent-black"
                onChange={(event) =>
                  setCustomItem((current) => ({
                    ...current,
                    taxable: event.target.checked,
                  }))
                }
                type="checkbox"
              />
              Item dikenai pajak
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                checked={customItem.physical}
                className="size-4 accent-black"
                onChange={(event) =>
                  setCustomItem((current) => ({
                    ...current,
                    physical: event.target.checked,
                  }))
                }
                type="checkbox"
              />
              Item merupakan produk fisik
            </label>
          </div>
          {customItem.physical ? (
            <div className="mt-4 grid min-w-0 grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_90px]">
              <label className="block text-[13px] font-medium text-ink">
                Berat item (opsional)
                <input
                  className={`${modalFieldClassName} mt-1.5`}
                  min="0"
                  onChange={(event) =>
                    setCustomItem((current) => ({
                      ...current,
                      weight: event.target.value,
                    }))
                  }
                  type="number"
                  value={customItem.weight}
                />
              </label>
              <div className="min-w-0 text-[13px] font-medium text-ink">
                <span>Unit berat</span>
              <DashboardSelect
                  label="Unit berat"
                  className="mt-1.5 w-full min-w-0"
                  height={40}
                  id="unit-berat-item-khusus"
                  onChange={(value) =>
                    setCustomItem((current) => ({
                      ...current,
                      weightUnit: value as CustomItem["weightUnit"],
                    }))
                  }
                  options={["g", "kg", "lb", "oz"]}
                  value={customItem.weightUnit}
                />
              </div>
            </div>
          ) : null}
          {customItem.physical ? (
            <p className="mt-2 text-xs leading-5 text-muted">
              Digunakan untuk menghitung tarif pengiriman secara akurat.
            </p>
          ) : null}
        </Dialog>
      ) : null}

      {dialog === "note" ? (
        <Dialog
          buka
          judul="Tambahkan catatan"
          onTutup={() => setDialog(null)}
          footer={
            <>
              <button
                className={secondaryButtonClassName}
                onClick={() => setDialog(null)}
                type="button"
              >
                Batal
              </button>
              <button
                className={primaryButtonClassName}
                disabled={!noteDraft.trim()}
                onClick={() => {
                  setNote(noteDraft.trim());
                  setDialog(null);
                }}
                type="button"
              >
                Selesai
              </button>
            </>
          }
        >
          <label className="sr-only" htmlFor="catatan-pesanan">
            Catatan
          </label>
          <div className="relative">
            <textarea
              className="min-h-16 w-full resize-none rounded-[10px] border border-[#d8d8d8] bg-white p-3 pr-16 text-sm leading-5 text-ink outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/10"
              id="catatan-pesanan"
              maxLength={5000}
              onChange={(event) => setNoteDraft(event.target.value)}
              value={noteDraft}
            />
            <span className="absolute right-3 bottom-3 text-xs text-muted">
              {noteDraft.length}/5000
            </span>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted">
            Untuk memberi komentar atau menyebut staf, gunakan Riwayat Aktivitas.
          </p>
        </Dialog>
      ) : null}

      {dialog === "customer" ? (
        <Dialog
          buka
          judul="Pelanggan baru"
          onTutup={() => {
            setDialog(null);
            setCustomerFormError("");
          }}
          footer={
            <>
              <button
                className={secondaryButtonClassName}
                onClick={() => setDialog(null)}
                type="button"
              >
                Batal
              </button>
              <button
                className={primaryButtonClassName}
                disabled={
                  !customersReady ||
                  (!newCustomer.firstName.trim() && !newCustomer.lastName.trim())
                }
                onClick={simpanPelangganDraf}
                type="button"
              >
                Buat pelanggan
              </button>
            </>
          }
        >
          <CustomerContactForm
            errors={newCustomerErrors}
            idPrefix="draft-customer"
            onChange={updateNewCustomer}
            value={newCustomer}
          />
          {customerFormError ? (
            <p className="mt-3 text-sm text-[#a33535]" role="alert">
              {customerFormError}
            </p>
          ) : null}
          {customerStorageWarning ? (
            <p className="mt-3 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-xs leading-4 text-[#634b00]" role="alert">
              {customerStorageWarning}
            </p>
          ) : null}
        </Dialog>
      ) : null}

      {dialog === "tags" ? (
        <Dialog
          buka
          judul="Tambahkan tag"
          onTutup={() => setDialog(null)}
          footer={
            <>
              <button
                className={secondaryButtonClassName}
                onClick={() => setDialog(null)}
                type="button"
              >
                Batalkan
              </button>
              <button
                className={primaryButtonClassName}
                onClick={() => setDialog(null)}
                type="button"
              >
                Simpan
              </button>
            </>
          }
        >
          <div className="flex gap-2">
            <label className="sr-only" htmlFor="cari-tag-draf">
              Filter pencarian tag
            </label>
            <input
              autoComplete="off"
              className={`${modalFieldClassName} min-w-0 flex-1`}
              id="cari-tag-draf"
              onChange={(event) => setTagSearch(event.target.value)}
              placeholder="Cari atau buat tag"
              value={tagSearch}
            />
            <DashboardSelect
              label="Urutkan menurut"
              className="w-[150px]"
              height={40}
              id="urut-tag-draf"
              onChange={setTagSort}
              options={["Sering digunakan", "Menurut abjad"]}
              value={tagSort}
            />
          </div>
          <div className="mt-4 min-h-[220px] border-t border-line pt-3">
            {filteredTags.length > 0 ? (
              <div className="space-y-2">
                {filteredTags.map((tag) => (
                  <label className="flex cursor-pointer items-center gap-2 text-sm" key={tag}>
                    <input
                      checked={selectedTags.includes(tag)}
                      className="size-4 accent-black"
                      onChange={(event) =>
                        setSelectedTags((current) =>
                          event.target.checked
                            ? [...current, tag]
                            : current.filter((selected) => selected !== tag),
                        )
                      }
                      type="checkbox"
                    />
                    {tag}
                  </label>
                ))}
              </div>
            ) : tagSearch.trim() ? (
              <button
                className="inline-flex h-8 cursor-pointer items-center rounded-full border border-dashed border-line px-3 text-sm text-ink hover:bg-[#f6f6f6]"
                onClick={tambahTag}
                type="button"
              >
                + Buat tag “{tagSearch.trim()}”
              </button>
            ) : (
              <p className="py-4 text-center text-sm text-muted">Belum ada tag</p>
            )}
          </div>
        </Dialog>
      ) : null}

      {dialog === "discount" ? (
        <Dialog
          buka
          judul="Tambahkan diskon"
          onTutup={() => setDialog(null)}
          footer={
            <>
              <button
                className={secondaryButtonClassName}
                onClick={() => setDialog(null)}
                type="button"
              >
                Batal
              </button>
              <button
                className={primaryButtonClassName}
                disabled={!Number(discountDraft) || Number(discountDraft) < 0}
                onClick={() => {
                  setDiscount(Math.min(subtotal, Number(discountDraft) || 0));
                  setDialog(null);
                }}
                type="button"
              >
                Tambahkan diskon
              </button>
            </>
          }
        >
          <label className="block text-[13px] font-medium text-ink" htmlFor="diskon-draf">
            Jumlah diskon (Rp)
          </label>
          <input
            className={`${modalFieldClassName} mt-1.5`}
            id="diskon-draf"
            min="0"
            onChange={(event) => setDiscountDraft(event.target.value)}
            type="number"
            value={discountDraft}
          />
        </Dialog>
      ) : null}

      {dialog === "shipping" ? (
        <Dialog
          buka
          judul="Tambahkan pengiriman atau pengantaran"
          onTutup={() => setDialog(null)}
          footer={
            <>
              <button
                className={secondaryButtonClassName}
                onClick={() => setDialog(null)}
                type="button"
              >
                Batal
              </button>
              <button
                className={primaryButtonClassName}
                disabled={!Number(shippingDraft) || Number(shippingDraft) < 0}
                onClick={() => {
                  setShipping(Number(shippingDraft) || 0);
                  setDialog(null);
                }}
                type="button"
              >
                Tambahkan
              </button>
            </>
          }
        >
          <label className="block text-[13px] font-medium text-ink" htmlFor="pengiriman-draf">
            Tarif pengiriman (Rp)
          </label>
          <input
            className={`${modalFieldClassName} mt-1.5`}
            id="pengiriman-draf"
            min="0"
            onChange={(event) => setShippingDraft(event.target.value)}
            type="number"
            value={shippingDraft}
          />
        </Dialog>
      ) : null}

      {dialog === "tax" ? (
        <Dialog
          buka
          judul="Estimasi pajak"
          onTutup={() => setDialog(null)}
          footer={
            <>
              <button
                className={secondaryButtonClassName}
                onClick={() => setDialog(null)}
                type="button"
              >
                Batal
              </button>
              <button
                className={primaryButtonClassName}
                onClick={() => {
                  setTaxApplied(taxDraft);
                  setDialog(null);
                }}
                type="button"
              >
                Selesai
              </button>
            </>
          }
        >
          <p className="text-sm leading-5 text-ink">
            Pajak berlaku untuk item yang ditandai kena pajak. Pratinjau ini belum menghitung nominalnya.
          </p>
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm text-ink">
            <input
              checked={taxDraft}
              className="size-4 accent-black"
              onChange={(event) => setTaxDraft(event.target.checked)}
              type="checkbox"
            />
            Kenakan pajak
          </label>
        </Dialog>
      ) : null}
    </>
  );
}
