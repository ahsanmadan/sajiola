"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import {
  Globe02Icon,
  HierarchyIcon,
  InformationCircleIcon,
  NoteEditIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { toast } from "sonner";
import {
  angkaSaja,
  CatatanRel,
  gayaMelayang,
  gayaTombolLain,
  gayaTombolUtama,
  IsianRupiah,
  PengaturJumlah,
  tulisRupiah,
} from "../../../components/bagian-formulir";
import { DashboardSelect } from "../../../components/dashboard-select";
import { IsianDiTempat } from "../../../components/isian-di-tempat";
import { PanelSamping } from "../../../components/panel-samping";
import Link from "next/link";
import { useMenuCatalog } from "../../../menu/menu-catalog";
import { formatRupiah } from "../../../menu/menu-utils";
import { CustomerContactFields as CustomerContactForm } from "../../../pelanggan/customer-contact-fields";
import {
  isValidCustomerPhone,
  useCustomerCatalog,
  type CustomerContactFields,
  type CustomerFields,
  type CustomerRecord,
} from "../../../pelanggan/customer-catalog";
import { BarisItemKhusus, fokusItemKhusus, type IsianItemKhusus } from "./baris-item-khusus";
import { gayaTertutup, PilihMenu, useLayarPenuh } from "../../../menu/pilih-menu/pilih-menu";
import {
  gabungkanPilihan,
  rapikanPilihan,
  susunUbin,
  type ItemDraf,
  type PilihanMenu,
} from "../../../menu/pilih-menu/pilihan-menu";
import { ikonHapus } from "@/components/ui/sonner";
import { Rangka, Tulang } from "../../../components/rangka";

type IsianTerbuka = "customer" | "discount" | "shipping" | "tax" | null;

const ID_KABAR_HAPUS = "hapus-item-draf";

const cardRadiusClassName =
  "rounded-[var(--s-section-border-radius-p100,var(--p-border-radius-container,1.25rem))]";
const fieldClassName =
  "h-8 w-full rounded-[10px] border border-[#d8d8d8] bg-white px-2.5 text-[13px] text-[#555] shadow-[0_1px_2px_rgba(0,0,0,0.06)] max-md:h-10 max-md:text-base";
const pillButtonClassName =
  "inline-flex h-7 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#ebebeb] px-3 text-xs leading-4 font-medium text-[#1a1a1a]";
const gayaPemicuBiaya =
  "cursor-pointer rounded text-left text-muted hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:min-h-10";
const gayaDiKartu = "mt-3 rounded-xl";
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
  const [terbuka, setTerbuka] = useState<IsianTerbuka>(null);
  const { buka: menuBuka, pemicu: tombolMenu, bukaLayar, tutupLayar } = useLayarPenuh();
  const [pilihan, setPilihan] = useState<PilihanMenu>({});
  const [locationId, setLocationId] = useState("");
  const [deliveryArea, setDeliveryArea] = useState("");
  const [items, setItems] = useState<ItemDraf[]>([]);
  const [itemKhususTerbuka, setItemKhususTerbuka] = useState(false);
  const [itemBaruIds, setItemBaruIds] = useState<string[]>([]);
  const tombolItemKhusus = useRef<HTMLButtonElement>(null);
  const [note, setNote] = useState("");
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
  const [discountDraft, setDiscountDraft] = useState("");
  const [discount, setDiscount] = useState(0);
  const [shippingDraft, setShippingDraft] = useState("");
  const [shipping, setShipping] = useState(0);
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
  const normalizedCustomerSearch = customerSearch.trim().toLocaleLowerCase("id-ID");
  const filteredCustomers = customers.filter((customer) =>
    `${customerDisplayName(customer)} ${customer.email} ${customer.phone} ${customer.tags.join(" ")}`
      .toLocaleLowerCase("id-ID")
      .includes(normalizedCustomerSearch),
  );
  const selectedCustomer = customers.find((customer) => customer.id === selectedCustomerId);
  // shortcut: the preview has no tax rates or carrier tariffs, so it does not calculate either.
  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
  const total = Math.max(0, subtotal - discount + shipping);
  const hasTaxableItems = items.some((item) => item.taxable === true);

  const batasJumlah = (item: ItemDraf) =>
    !item.inventoryTracked || item.continueSellingWhenOutOfStock ? undefined : (item.stockLimit ?? 0);

  const susun = (dapur: string, area: string) =>
    susunUbin({ menus, categories, locations, locationId: dapur, deliveryArea: area, items });
  const ubin = susun(locationId, deliveryArea);

  function masukkanPilihan() {
    const hasil = gabungkanPilihan(items, pilihan, ubin);
    setItems(hasil.items);
    setItemBaruIds(hasil.idBaru);
    setPilihan({});
    toast.dismiss(ID_KABAR_HAPUS);
  }

  /** Kabar "Urungkan" ditutup, karena stok item yang dihapus dihitung untuk tempat sebelumnya. */
  function gantiTempat(dapur: string, area: string) {
    setLocationId(dapur);
    setDeliveryArea(area);
    setPilihan(rapikanPilihan(pilihan, susun(dapur, area)));
    toast.dismiss(ID_KABAR_HAPUS);
  }

  function ubahJumlah(item: ItemDraf, quantity: number) {
    if (quantity > 0) {
      setItems((current) =>
        current.map((satu) => (satu.id === item.id ? { ...satu, quantity } : satu)),
      );
      return;
    }
    const letak = items.indexOf(item);
    // Barisnya hilang, jadi fokus dipindah ke tombol yang pasti ada.
    flushSync(() => setItems((current) => current.filter((satu) => satu.id !== item.id)));
    tombolMenu.current?.focus({ preventScroll: true });
    toast(`${item.title} dihapus dari pesanan.`, {
      icon: ikonHapus,
      id: ID_KABAR_HAPUS,
      action: {
        label: "Urungkan",
        onClick: () =>
          setItems((current) =>
            current.some((satu) => satu.id === item.id)
              ? current
              : current.toSpliced(letak, 0, item),
          ),
      },
    });
  }

  function tambahkanItemKhusus({ nama, harga, jumlah, kenaPajak }: IsianItemKhusus) {
    const id = `custom-${crypto.randomUUID()}`;
    setItems((current) => [
      ...current,
      {
        id,
        brand: "Item khusus",
        title: nama,
        price: harga,
        quantity: jumlah,
        taxable: kenaPajak,
        physical: true,
        weight: 0,
        weightUnit: "kg",
      },
    ]);
    setItemBaruIds([id]);
  }

  function bukaItemKhusus() {
    if (itemKhususTerbuka) fokusItemKhusus();
    else setItemKhususTerbuka(true);
  }

  function tutupItemKhusus() {
    // Tombolnya bisa berganti ke keadaan kosong, jadi fokus dipindah setelah tampil.
    flushSync(() => setItemKhususTerbuka(false));
    tombolItemKhusus.current?.focus();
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
    setTerbuka(null);
  }

  /** Koma memisahkan beberapa tag sekaligus. */
  function tambahTag(teks: string) {
    const baru = teks.split(",").map((tag) => tag.trim()).filter(Boolean);
    const gabung = (current: string[]) => [...new Set([...current, ...baru])];
    setKnownTags(gabung);
    setSelectedTags(gabung);
    setTagSearch("");
  }

  const saranTag = knownTags.filter(
    (tag) =>
      !selectedTags.includes(tag) &&
      tag.toLocaleLowerCase("id-ID").includes(tagSearch.trim().toLocaleLowerCase("id-ID")),
  );

  return (
    <>
      {menuBuka ? (
        <PilihMenu
          labelKembali="Kembali ke pesanan"
          onPilihan={setPilihan}
          onTambah={() => tutupLayar(masukkanPilihan)}
          onTutup={() => tutupLayar()}
          pilihan={pilihan}
          siap={katalogSiap}
          ubin={ubin}
        />
      ) : null}
      {/* Tidak dilepas, supaya isian draf dan baris item khusus tetap utuh. */}
      <div
        className={menuBuka ? gayaTertutup : "px-5 py-8 sm:px-4 sm:pt-3 sm:pb-8"}
        inert={menuBuka}
      >
        <div className="kepala-lekat flex h-8 items-center gap-2 [--atas:2rem] sm:top-0 sm:[--atas:0.75rem]">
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
            <span className="relative grid size-4 shrink-0 place-items-center">
              <HugeiconsIcon
                aria-hidden="true"
                color="currentColor"
                icon={NoteEditIcon}
                size={16}
                strokeWidth={1.5}
              />
            </span>
            <span>Draf</span>
          </Link>
          <span aria-hidden="true" className="-mx-1 text-sm text-[#4a4a4a]">/</span>
          <h1 className="truncate text-sm leading-5 font-medium text-ink">Buat pesanan</h1>
        </div>

        <div className="mx-auto mt-5 grid w-full max-w-[70.5rem] grid-cols-1 xl:grid-cols-[minmax(0,47.5rem)_17.5rem] xl:gap-x-12">
          <p className="sr-only" id="pratinjau-draf" role="note">
            Semua perubahan pada halaman ini hanya pratinjau dan tidak dikirim
            ke Shopify atau disimpan ke server.
          </p>

          <div className="mt-3 min-w-0">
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
                      id="draft-fulfillment-location"
                      label="Lokasi pemenuhan"
                      onChange={(dapur) => gantiTempat(dapur, deliveryArea)}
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
                        id="draft-delivery-area"
                        label="Area pengantaran"
                        onChange={(area) => gantiTempat(locationId, area)}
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
                {items.length === 0 && !itemKhususTerbuka ? (
                  <div
                    className={`flex flex-wrap justify-center gap-2 ${cardRadiusClassName} border border-dashed border-line bg-white px-4 py-4`}
                  >
                    <button
                      aria-describedby="pratinjau-draf"
                      className={pillButtonClassName}
                      onClick={() => bukaLayar(() => setItemBaruIds([]))}
                      ref={tombolMenu}
                      type="button"
                    >
                      <span aria-hidden="true">+</span>
                      Menu
                    </button>
                    <button
                      aria-describedby="pratinjau-draf"
                      className={pillButtonClassName}
                      onClick={bukaItemKhusus}
                      ref={tombolItemKhusus}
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
                          className={`grid grid-cols-[48px_minmax(0,1fr)_40px] items-center gap-x-2 gap-y-2 px-3 py-2.5 md:flex md:gap-3 ${itemBaruIds.includes(item.id) ? "transition-colors delay-300 duration-1000 starting:bg-accent-soft motion-reduce:transition-none" : ""}`}
                          key={item.id}
                        >
                          {item.image ? (
                            <Image
                              alt=""
                              className="row-start-1 col-start-1 size-12 shrink-0 rounded-md object-cover"
                              height={48}
                              src={item.image}
                              width={48}
                            />
                          ) : (
                            <span
                              aria-hidden="true"
                              className="row-start-1 col-start-1 grid size-12 shrink-0 place-items-center rounded-md bg-[#f1f1f1] text-xs text-muted"
                            >
                              Item
                            </span>
                          )}
                          <div className="row-start-1 col-start-2 min-w-0 md:flex-1">
                            <p className="truncate text-[13px] font-medium text-ink">
                              {item.brand}
                            </p>
                            <p className="line-clamp-2 wrap-anywhere text-sm text-ink md:block md:truncate">
                              {item.title}
                            </p>
                          </div>
                          <PengaturJumlah
                            className="row-start-2 col-start-2 justify-self-start"
                            jumlah={item.quantity}
                            maks={batasJumlah(item)}
                            nama={item.title}
                            onJumlah={(jumlah) => ubahJumlah(item, jumlah)}
                          />
                          <span className="row-start-2 col-start-2 col-end-4 justify-self-end whitespace-nowrap text-right text-sm text-ink md:min-w-[92px]">
                            {formatRupiah(item.price * item.quantity)}
                          </span>
                          <button
                            aria-label={`Hapus ${item.title}`}
                            className="row-start-1 col-start-3 grid size-7 cursor-pointer place-items-center rounded-full text-lg text-muted hover:bg-[#f1f1f1] hover:text-ink max-md:size-10"
                            onClick={() => ubahJumlah(item, 0)}
                            type="button"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      {itemKhususTerbuka ? (
                        <BarisItemKhusus onTambah={tambahkanItemKhusus} onTutup={tutupItemKhusus} />
                      ) : null}
                    </div>
                    <div className="flex flex-wrap justify-center gap-2 border-t border-line px-4 py-3">
                      <button
                        aria-describedby="pratinjau-draf"
                        className={pillButtonClassName}
                        onClick={() => bukaLayar(() => setItemBaruIds([]))}
                        ref={tombolMenu}
                        type="button"
                      >
                        <span aria-hidden="true">+</span>
                        Menu
                      </button>
                      <button
                        aria-describedby="pratinjau-draf"
                        className={pillButtonClassName}
                        onClick={bukaItemKhusus}
                        ref={tombolItemKhusus}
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
                      <div>
                        <div className="flex justify-between gap-4">
                          <button
                            aria-describedby="pratinjau-draf"
                            aria-expanded={terbuka === "discount"}
                            className={gayaPemicuBiaya}
                            onClick={() => {
                              setDiscountDraft(discount ? tulisRupiah(String(discount)) : "");
                              setTerbuka(terbuka === "discount" ? null : "discount");
                            }}
                            type="button"
                          >
                            {discount ? "Diskon" : "Tambah diskon"}
                          </button>
                          <span className="text-muted">
                            {discount ? `− ${formatRupiah(discount)}` : formatRupiah(0, 2)}
                          </span>
                        </div>
                        <IsianBiaya
                          buka={terbuka === "discount"}
                          id="diskon-draf"
                          judul="Diskon"
                          label="Jumlah diskon"
                          nilai={discountDraft}
                          onSimpan={(jumlah) => {
                            setDiscount(Math.min(subtotal, jumlah));
                            setTerbuka(null);
                          }}
                          onTutup={() => setTerbuka(null)}
                          onUbah={setDiscountDraft}
                          terisi={discount > 0}
                        />
                      </div>
                      <div>
                        <div className="flex justify-between gap-4">
                          <button
                            aria-describedby="pratinjau-draf"
                            aria-expanded={terbuka === "shipping"}
                            className={`${gayaPemicuBiaya} max-w-52`}
                            onClick={() => {
                              setShippingDraft(shipping ? tulisRupiah(String(shipping)) : "");
                              setTerbuka(terbuka === "shipping" ? null : "shipping");
                            }}
                            type="button"
                          >
                            {shipping ? "Pengiriman" : "Tambah pengiriman atau pengantaran"}
                          </button>
                          <span className="whitespace-nowrap text-muted">
                            {shipping ? formatRupiah(shipping) : formatRupiah(0, 2)}
                          </span>
                        </div>
                        <IsianBiaya
                          buka={terbuka === "shipping"}
                          id="pengiriman-draf"
                          judul="Pengiriman atau pengantaran"
                          label="Tarif pengiriman"
                          nilai={shippingDraft}
                          onSimpan={(jumlah) => {
                            setShipping(jumlah);
                            setTerbuka(null);
                          }}
                          onTutup={() => setTerbuka(null)}
                          onUbah={setShippingDraft}
                          terisi={shipping > 0}
                        />
                      </div>
                      <div>
                        <div className="flex justify-between gap-4">
                          <button
                            aria-describedby="pratinjau-draf"
                            aria-expanded={terbuka === "tax"}
                            className={`${gayaPemicuBiaya} inline-flex items-center gap-1.5`}
                            onClick={() => setTerbuka(terbuka === "tax" ? null : "tax")}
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
                          <span className="text-right text-muted">
                            {taxApplied
                              ? hasTaxableItems
                                ? "Belum dihitung"
                                : "Tidak ada item kena pajak"
                              : "Tidak diterapkan"}
                          </span>
                        </div>
                        <IsianDiTempat
                          buka={terbuka === "tax"}
                          className={gayaDiKartu}
                          judul="Estimasi pajak"
                          onTutup={() => setTerbuka(null)}
                        >
                          <label className="flex min-h-6 cursor-pointer items-center gap-2 text-sm text-ink max-md:min-h-10">
                            <input
                              checked={taxApplied}
                              className="size-4"
                              onChange={(event) => setTaxApplied(event.target.checked)}
                              type="checkbox"
                            />
                            Kenakan pajak
                          </label>
                          <p className="mt-1.5 text-xs leading-4 text-muted">
                            Berlaku untuk item yang ditandai kena pajak. Pratinjau ini belum
                            menghitung nominalnya.
                          </p>
                        </IsianDiTempat>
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
            className="grid content-start gap-0 max-xl:mt-9 xl:mt-[-2px]"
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
                    className={`absolute top-[calc(100%+6px)] left-0 z-20 w-full overflow-hidden ${gayaMelayang}`}
                    id="draft-customer-picker"
                    role="region"
                  >
                    <label className="sr-only" htmlFor="cari-pelanggan-draf">
                      Cari atau buat pelanggan
                    </label>
                    <input
                      autoComplete="off"
                      className="h-10 w-full border-b border-line px-3 text-sm outline-none focus:ring-2 focus:ring-inset focus:ring-[#111]/15 max-md:text-base"
                      id="cari-pelanggan-draf"
                      onChange={(event) => setCustomerSearch(event.target.value)}
                      placeholder="Cari atau buat pelanggan"
                      value={customerSearch}
                    />
                    <div className="max-h-56 overflow-y-auto p-1.5">
                      {!customersReady ? (
                        <Rangka className="grid gap-3 px-2.5 py-3" label="Memuat pelanggan">
                          <Tulang className="h-3.5 w-3/5" />
                          <Tulang className="h-3.5 w-2/5" />
                        </Rangka>
                      ) : filteredCustomers.length ? (
                        <ul aria-label="Hasil pencarian pelanggan" className="grid gap-0.5">
                          {filteredCustomers.map((customer) => (
                            <li key={customer.id}>
                              <button
                                aria-current={selectedCustomerId === customer.id ? "true" : undefined}
                                className="flex min-h-11 w-full cursor-pointer flex-col justify-center rounded-xl px-2.5 py-1.5 text-left hover:bg-[#f5f5f5] focus-visible:outline-2 focus-visible:outline-accent"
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
                        setTerbuka("customer");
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

            <div className="border-b border-line py-4">
              <CatatanRel
                id="catatan-pesanan"
                judul="Catatan"
                keterangan="Untuk memberi komentar atau menyebut staf, gunakan Riwayat Aktivitas."
                label="Catatan untuk pesanan ini"
                maxLength={5000}
                nilai={note}
                onUbah={setNote}
              />
            </div>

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
                  id="mata-uang-draf"
                  onChange={() => {}}
                  options={["Rupiah Indonesia (IDR Rp)"]}
                  value="Rupiah Indonesia (IDR Rp)"
                />
              </div>
            </section>

            <section className="pt-[23px]">
              <label className="text-sm font-semibold leading-5 text-ink" htmlFor="tag-draf">
                Tag
              </label>
              {selectedTags.length ? (
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {selectedTags.map((tag) => (
                    <li
                      className="inline-flex max-w-full items-center rounded-full bg-[#ededed] pl-2.5 text-[13px] text-ink"
                      key={tag}
                    >
                      <span className="truncate">{tag}</span>
                      <button
                        aria-label={`Hapus tag ${tag}`}
                        className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-[#4a4a4a] hover:bg-[#dedede] focus-visible:outline-2 focus-visible:outline-accent max-md:size-10"
                        onClick={() => {
                          setSelectedTags((current) => current.filter((satu) => satu !== tag));
                          document.getElementById("tag-draf")?.focus();
                        }}
                        type="button"
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              <input
                aria-describedby="pratinjau-draf"
                autoComplete="off"
                className={`${fieldClassName} mt-2.5`}
                id="tag-draf"
                onBlur={() => tambahTag(tagSearch)}
                onChange={(event) =>
                  event.target.value.includes(",")
                    ? tambahTag(event.target.value)
                    : setTagSearch(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                  event.preventDefault();
                  tambahTag(tagSearch);
                }}
                placeholder="Ketik lalu Enter"
                type="text"
                value={tagSearch}
              />
              {saranTag.length ? (
                <div aria-label="Tag yang pernah dipakai" className="mt-2 flex flex-wrap gap-1.5" role="group">
                  {saranTag.map((tag) => (
                    <button
                      aria-label={`Tambah tag ${tag}`}
                      className="inline-flex h-7 max-w-full cursor-pointer items-center gap-1 rounded-full border border-dashed border-[#c9c9c9] px-2.5 text-[13px] text-ink hover:bg-[#f6f6f6] focus-visible:outline-2 focus-visible:outline-accent max-md:h-10"
                      key={tag}
                      onClick={() => tambahTag(tag)}
                      onMouseDown={(event) => event.preventDefault()}
                      type="button"
                    >
                      <span aria-hidden="true">+</span>
                      <span className="truncate">{tag}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </section>
          </aside>
        </div>
      </div>

        <PanelSamping
          buka={terbuka === "customer"}
          judul="Pelanggan baru"
          onTutup={() => {
            setTerbuka(null);
            setCustomerFormError("");
          }}
          footer={
            <>
              <button
                className={gayaTombolLain}
                onClick={() => setTerbuka(null)}
                type="button"
              >
                Batal
              </button>
              <button
                className={gayaTombolUtama}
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
        </PanelSamping>

    </>
  );
}

function IsianBiaya({
  buka,
  id,
  judul,
  label,
  nilai,
  terisi,
  onUbah,
  onSimpan,
  onTutup,
}: {
  buka: boolean;
  id: string;
  judul: string;
  label: string;
  nilai: string;
  /** Sudah ada nilainya, jadi boleh dikosongkan untuk menghapus. */
  terisi: boolean;
  onUbah: (nilai: string) => void;
  onSimpan: (jumlah: number) => void;
  onTutup: () => void;
}) {
  const jumlah = Number(angkaSaja(nilai));
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (jumlah || terisi) onSimpan(jumlah);
      }}
    >
      <IsianDiTempat
        buka={buka}
        className={gayaDiKartu}
        footer={
          <>
            <button className={gayaTombolLain} onClick={onTutup} type="button">
              Batal
            </button>
            <button className={gayaTombolUtama} disabled={!jumlah && !terisi} type="submit">
              {jumlah || !terisi ? "Simpan" : "Hapus"}
            </button>
          </>
        }
        judul={judul}
        onTutup={onTutup}
      >
        <label className="block text-[13px] font-medium text-ink" htmlFor={id}>
          {label}
        </label>
        <IsianRupiah className="mt-1.5 md:max-w-60" id={id} nilai={nilai} onUbah={onUbah} />
      </IsianDiTempat>
    </form>
  );
}
