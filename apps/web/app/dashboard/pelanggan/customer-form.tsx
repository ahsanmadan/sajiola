"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  Add01Icon,
  ArrowLeft01Icon,
  Cancel01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Dialog } from "@/components/animate-ui/dialog";
import { DashboardSelect } from "../components/dashboard-select";
import { CustomerContactFields } from "./customer-contact-fields";
import {
  isValidCustomerPhone,
  useCustomerCatalog,
  type CustomerAddress,
  type CustomerFields,
  type CustomerRecord,
  type CustomerTaxSetting,
} from "./customer-catalog";

const emptyCustomer: CustomerFields = {
  firstName: "",
  lastName: "",
  language: "Indonesia",
  email: "",
  phone: "",
  phoneCountryCode: "+62",
  marketingConsent: { email: false, sms: false, whatsapp: false },
  primaryAddress: null,
  taxSetting: "Pungut pajak",
  note: "",
  tags: [],
};

const emptyAddress: CustomerAddress = {
  firstName: "",
  lastName: "",
  company: "",
  address: "",
  apartment: "",
  city: "",
  province: "",
  postalCode: "",
  country: "Indonesia",
  phone: "",
};

const primaryButtonClassName =
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-full bg-[#101010] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:bg-[#d8d8d8] disabled:text-[#777] motion-reduce:transition-none";
const secondaryButtonClassName =
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-full border border-line bg-white px-3 text-sm font-medium text-ink transition-colors hover:bg-[#f5f5f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none";
const inputClassName =
  "h-10 w-full rounded-[10px] border border-[#d8d8d8] bg-white px-3 text-sm text-ink outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/10 max-md:text-base";

type ContactErrorKey = "firstName" | "lastName" | "email" | "phone";

function cloneFields(fields: CustomerFields): CustomerFields {
  return {
    ...fields,
    marketingConsent: { ...fields.marketingConsent },
    primaryAddress: fields.primaryAddress ? { ...fields.primaryAddress } : null,
    tags: [...fields.tags],
  };
}

function displayName(customer: Pick<CustomerRecord, "firstName" | "lastName">) {
  return `${customer.firstName} ${customer.lastName}`.trim();
}

export function CustomerForm({ customerId }: { customerId?: string }) {
  const router = useRouter();
  const { customers, ready, storageWarning, addCustomer, updateCustomer } = useCustomerCatalog();
  const [fields, setFields] = useState<CustomerFields>(emptyCustomer);
  const [initialFields, setInitialFields] = useState<CustomerFields>(emptyCustomer);
  const [initialized, setInitialized] = useState(false);
  const [missing, setMissing] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<ContactErrorKey, string>>>({});
  const [formError, setFormError] = useState("");
  const [addressOpen, setAddressOpen] = useState(false);
  const [addressDraft, setAddressDraft] = useState<CustomerAddress>(emptyAddress);
  const [addressError, setAddressError] = useState("");
  const [tagDraft, setTagDraft] = useState("");
  const [tagError, setTagError] = useState("");
  const [tagEditing, setTagEditing] = useState(false);
  const tagAddButtonRef = useRef<HTMLButtonElement>(null);
  const [saveBarShakeKey, setSaveBarShakeKey] = useState(0);
  const [stickyHeaderRaised, setStickyHeaderRaised] = useState(false);
  const stickyHeaderSentinelRef = useRef<HTMLDivElement>(null);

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
    if (!customerId) {
      setFields(cloneFields(emptyCustomer));
      setInitialFields(cloneFields(emptyCustomer));
      setMissing(false);
      setInitialized(true);
      return;
    }
    const customer = customers.find((item) => item.id === customerId);
    if (!customer) {
      setMissing(true);
      setInitialized(true);
      return;
    }
    const customerFields: CustomerFields = {
      firstName: customer.firstName,
      lastName: customer.lastName,
      language: customer.language,
      email: customer.email,
      phone: customer.phone,
      phoneCountryCode: customer.phoneCountryCode,
      marketingConsent: customer.marketingConsent,
      primaryAddress: customer.primaryAddress,
      taxSetting: customer.taxSetting,
      note: customer.note,
      tags: customer.tags,
    };
    setFields(cloneFields(customerFields));
    setInitialFields(cloneFields(customerFields));
    setMissing(false);
    setInitialized(true);
  }, [customerId, customers, ready]);

  const dirty =
    initialized && JSON.stringify(fields) !== JSON.stringify(initialFields);
  const title = customerId ? displayName(fields) || "Edit pelanggan" : "Pelanggan baru";

  function updateContact(field: ContactErrorKey | "phoneCountryCode", value: string) {
    setFields((current) => ({
      ...current,
      [field]: value,
      marketingConsent: {
        ...current.marketingConsent,
        ...(field === "email" && current.email !== value ? { email: false } : {}),
        ...((field === "phone" && current.phone !== value) ||
        (field === "phoneCountryCode" && current.phoneCountryCode !== value)
          ? { sms: false, whatsapp: false }
          : {}),
      },
    }));
    setErrors((current) => ({ ...current, [field]: "" }));
    setFormError("");
  }

  function updateAddress<K extends keyof CustomerAddress>(key: K, value: CustomerAddress[K]) {
    setAddressDraft((current) => ({ ...current, [key]: value }));
    setAddressError("");
  }

  function openAddress() {
    setAddressDraft(
      fields.primaryAddress
        ? { ...fields.primaryAddress }
        : {
            ...emptyAddress,
            firstName: fields.firstName,
            lastName: fields.lastName,
            phone: fields.phone,
          },
    );
    setAddressError("");
    setAddressOpen(true);
  }

  function saveAddress() {
    if (!addressDraft.address.trim()) {
      setAddressError("Masukkan alamat jalan.");
      return;
    }
    if (!isValidCustomerPhone(addressDraft.phone)) {
      setAddressError("Masukkan nomor telepon alamat yang valid.");
      return;
    }
    setFields((current) => ({
      ...current,
      primaryAddress: {
        ...addressDraft,
        firstName: addressDraft.firstName.trim() || current.firstName.trim(),
        lastName: addressDraft.lastName.trim() || current.lastName.trim(),
      },
    }));
    setAddressOpen(false);
  }

  function addTag() {
    const tag = tagDraft.trim();
    if (!tag) return;
    if (tag.length > 80) {
      setTagError("Tag maksimal 80 karakter.");
      return;
    }
    if (fields.tags.some((item) => item.toLocaleLowerCase("id-ID") === tag.toLocaleLowerCase("id-ID"))) {
      setTagError("Tag ini sudah ditambahkan.");
      return;
    }
    if (fields.tags.length >= 30) {
      setTagError("Maksimal 30 tag.");
      return;
    }
    setFields((current) => ({ ...current, tags: [...current.tags, tag] }));
    setTagDraft("");
    setTagError("");
    setTagEditing(false);
    tagAddButtonRef.current?.focus();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Partial<Record<ContactErrorKey, string>> = {};
    if (!fields.firstName.trim() && !fields.lastName.trim()) {
      nextErrors.firstName = "Masukkan nama pelanggan.";
    }
    if (fields.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) {
      nextErrors.email = "Masukkan alamat email yang valid.";
    }
    if (!isValidCustomerPhone(fields.phone)) {
      nextErrors.phone = "Masukkan nomor telepon yang valid.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const firstInvalid = Object.keys(nextErrors)[0];
      const fieldId =
        firstInvalid === "firstName"
          ? "customer-first-name"
          : firstInvalid === "lastName"
            ? "customer-last-name"
            : `customer-${firstInvalid}`;
      document.getElementById(fieldId)?.focus();
      return;
    }

    const normalized = cloneFields({
      ...fields,
      firstName: fields.firstName.trim(),
      lastName: fields.lastName.trim(),
      email: fields.email.trim(),
      phone: fields.phone.trim(),
      note: fields.note.trim(),
      tags: fields.tags.map((tag) => tag.trim()).filter(Boolean),
    });
    const saved = customerId
      ? updateCustomer(customerId, normalized)
      : addCustomer(normalized);
    if (!saved) {
      setFormError("Data pelanggan tidak valid atau penyimpanan tidak tersedia.");
      return;
    }
    toast.success(customerId ? "Pelanggan diperbarui." : "Pelanggan ditambahkan.", {
      position: "top-center",
    });
    router.push("/dashboard/pelanggan");
  }

  function navigasiKe(href: string) {
    if (dirty) {
      setSaveBarShakeKey((key) => key + 1);
      return;
    }
    router.push(href);
  }

  function kembali() {
    navigasiKe("/dashboard/pelanggan");
  }

  if (!ready || !initialized) {
    return <p className="px-5 py-10 text-center text-sm text-muted" role="status">Memuat pelanggan…</p>;
  }

  if (missing) {
    return (
      <div className="px-5 py-10 sm:px-8">
        <h1 className="text-xl font-semibold text-ink">Pelanggan tidak ditemukan</h1>
        <p className="mt-2 text-sm text-muted">Profil ini tidak tersedia di penyimpanan browser.</p>
        <Link className="mt-4 inline-flex text-sm font-medium text-accent underline" href="/dashboard/pelanggan">
          Kembali ke Pelanggan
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
          className={`pointer-events-auto absolute top-0 left-1/2 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#101010] p-1 pl-3 text-white shadow-[0_12px_28px_rgba(0,0,0,0.24)] transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none ${
            dirty ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
          } ${saveBarShakeKey ? "menu-savebar-shake" : ""}`}
          inert={!dirty}
          key={saveBarShakeKey}
          role={dirty ? "status" : undefined}
        >
          <span className="min-w-0 truncate text-[13px] font-medium">Perubahan yang belum disimpan</span>
          <button
            className="inline-flex h-7 shrink-0 items-center rounded-full bg-[#303030] px-3 text-[13px] font-medium text-white transition-colors duration-100 hover:bg-[#3a3a3a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            onClick={() => {
              setFields(cloneFields(initialFields));
              setErrors({});
              setFormError("");
            }}
            type="button"
          >
            Buang
          </button>
          <button
            aria-label="Simpan"
            className="inline-flex h-7 min-w-[64px] shrink-0 items-center justify-center rounded-full bg-white px-3 text-[13px] font-medium text-[#101010] transition-colors duration-100 hover:bg-[#e5e5e5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            form="customer-form"
            type="submit"
          >
            Simpan
          </button>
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
            aria-label="Kembali ke Pelanggan"
            className="group/back relative grid size-7 shrink-0 place-items-center rounded-full bg-white text-[#101010] shadow-[0_0_0_1px_rgba(0,0,0,0.07),0_2px_20px_rgba(0,0,0,0.03),0_5px_20px_rgba(0,0,0,0.03),0_8px_60px_rgba(0,0,0,0.03)] transition-[background-color,box-shadow] duration-0 ease-[cubic-bezier(0.2,0.8,0,1)] hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
            onClick={kembali}
            type="button"
          >
            <HugeiconsIcon aria-hidden="true" className="size-5" icon={ArrowLeft01Icon} size={20} strokeWidth={1.5} />
            <span aria-hidden="true" className="pointer-events-none absolute top-[calc(100%+2px)] left-1/2 z-50 flex h-7 min-w-10 -translate-x-1/2 items-center justify-center rounded-lg bg-[#101010] px-2 text-xs font-medium leading-4 text-white opacity-0 shadow-md transition-opacity duration-75 group-hover/back:opacity-100 motion-reduce:transition-none">
              Pelanggan
            </span>
          </button>
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-sm">
            <Link
              className="inline-flex h-7 items-center gap-1 rounded-full px-1 text-sm leading-5 text-[#4a4a4a] no-underline transition-colors duration-100 ease-[cubic-bezier(0.25,0.1,0.25,1)] hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
              href="/dashboard/pelanggan"
              onClick={(event) => {
                if (dirty) {
                  event.preventDefault();
                  setSaveBarShakeKey((key) => key + 1);
                }
              }}
            >
              <span className="relative grid size-4 shrink-0 place-items-center">
                <HugeiconsIcon aria-hidden="true" icon={UserGroupIcon} size={16} strokeWidth={1.5} />
              </span>
              Pelanggan
            </Link>
            <span aria-hidden="true" className="text-[#4a4a4a]">/</span>
            <h1 className="truncate text-sm leading-5 font-medium text-ink">{title}</h1>
          </nav>
        </header>
      </div>

      <div className="mx-auto mt-5 w-full max-w-[1320px] px-5 sm:px-6">
        {storageWarning ? (
          <p className="mb-4 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]" role="alert">
            {storageWarning}
          </p>
        ) : null}

        <form
          className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,820px)_300px] xl:justify-center xl:gap-12"
          id="customer-form"
          noValidate
          onSubmit={submit}
        >
          <div className="grid grid-cols-1 content-start gap-4">
            <section className="rounded-[20px] border border-line bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)] sm:p-5">
              <h2 className="text-sm font-semibold text-ink">Gambaran umum pelanggan</h2>
              <div className="mt-4 grid grid-cols-1 gap-4">
                <CustomerContactFields
                  errors={errors}
                  idPrefix="customer"
                  onChange={updateContact}
                  value={fields}
                />
                <label className="block text-[13px] font-medium text-ink" htmlFor="customer-language">
                  Bahasa
                  <DashboardSelect
                    alignItemWithTrigger={false}
                    className="mt-1.5 w-full max-md:!h-10"
                    height={32}
                    id="customer-language"
                    label="Bahasa"
                    onChange={() => setFields((current) => ({ ...current, language: "Indonesia" }))}
                    options={["Indonesia"]}
                    value={fields.language}
                  />
                  <span className="mt-1 block text-xs font-normal text-muted">
                    Pelanggan menerima notifikasi dalam bahasa ini.
                  </span>
                </label>
                <div className="border-t border-line pt-3">
                  <p className="text-[13px] font-medium text-ink">Persetujuan pemasaran</p>
                  <div className="mt-2 grid grid-cols-1 gap-2">
                    {([
                      ["email", "Pelanggan setuju untuk menerima email pemasaran."],
                      ["sms", "Pelanggan setuju untuk menerima pesan teks pemasaran SMS."],
                      ["whatsapp", "Pelanggan setuju untuk menerima pesan pemasaran WhatsApp."],
                    ] as const).map(([channel, label]) => {
                      const disabled = channel === "email" ? !fields.email.trim() : !fields.phone.trim();
                      return (
                        <label className="flex min-h-8 items-center gap-2 text-sm text-ink" key={channel}>
                          <input
                            checked={fields.marketingConsent[channel]}
                            disabled={disabled}
                            onChange={(event) =>
                              setFields((current) => ({
                                ...current,
                                marketingConsent: {
                                  ...current.marketingConsent,
                                  [channel]: event.target.checked,
                                },
                              }))
                            }
                            type="checkbox"
                          />
                          {label}
                        </label>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-xs leading-4 text-muted">
                    Minta izin pelanggan sebelum mencatat persetujuan pemasaran. Persetujuan ini tidak mengirim pesan.
                  </p>
                </div>
                {formError ? (
                  <p className="text-sm text-[#a33535]" role="alert">
                    {formError}
                  </p>
                ) : null}
              </div>
            </section>

            <section className="rounded-[20px] border border-line bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)] sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-ink">Alamat utama</h2>
                  <p className="mt-0.5 text-xs text-muted">Alamat untuk pengantaran pesanan pelanggan ini.</p>
                </div>
                <button className={`${secondaryButtonClassName} shrink-0 whitespace-nowrap`} onClick={openAddress} type="button">
                  {fields.primaryAddress ? "Edit alamat" : "Tambah alamat"}
                </button>
              </div>
              {fields.primaryAddress ? (
                <address className="mt-4 border-t border-line pt-3 text-sm leading-5 text-ink not-italic">
                  <span className="block font-medium">
                    {`${fields.primaryAddress.firstName} ${fields.primaryAddress.lastName}`.trim() ||
                      displayName(fields)}
                  </span>
                  {fields.primaryAddress.company ? <span className="block">{fields.primaryAddress.company}</span> : null}
                  <span className="block">{fields.primaryAddress.address}</span>
                  {fields.primaryAddress.apartment ? <span className="block">{fields.primaryAddress.apartment}</span> : null}
                  <span className="block">
                    {[fields.primaryAddress.city, fields.primaryAddress.province, fields.primaryAddress.postalCode]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                  <span className="block">{fields.primaryAddress.country}</span>
                  {fields.primaryAddress.phone ? <span className="block">{fields.primaryAddress.phone}</span> : null}
                </address>
              ) : (
                <p className="mt-4 border-t border-line pt-3 text-sm text-muted">Belum ada alamat utama.</p>
              )}
            </section>

            <section className="rounded-[20px] border border-line bg-white p-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)] sm:p-5">
              <h2 className="text-sm font-semibold text-ink">Detail pajak</h2>
              <label className="mt-3 block text-[13px] font-medium text-ink" htmlFor="customer-tax-setting">
                Pengaturan pajak
                <DashboardSelect
                  alignItemWithTrigger={false}
                  className="mt-1.5 w-full max-md:!h-10"
                  height={32}
                  id="customer-tax-setting"
                  label="Pengaturan pajak"
                  onChange={(value) =>
                    setFields((current) => ({
                      ...current,
                      taxSetting: value as CustomerTaxSetting,
                    }))
                  }
                  options={[
                    "Pungut pajak",
                    "Pungut pajak kecuali jika ada pengecualian",
                    "Jangan pungut pajak",
                  ]}
                  value={fields.taxSetting}
                />
              </label>
              <p className="mt-2 text-xs leading-4 text-muted">
                Preferensi ini disimpan untuk profil saja dan belum mengubah perhitungan pajak pesanan.
              </p>
            </section>
          </div>

          <aside className="grid grid-cols-1 content-start gap-4">
            <section className="border-b border-line pb-4">
              <label className="block text-sm font-semibold text-ink" htmlFor="customer-note">
                Catatan
              </label>
              <textarea
                className="mt-2 min-h-24 w-full resize-y rounded-[10px] border border-line p-3 text-sm leading-5 text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20 max-md:text-base"
                id="customer-note"
                maxLength={2000}
                onChange={(event) => setFields((current) => ({ ...current, note: event.target.value }))}
                placeholder="Tambahkan catatan pribadi"
                value={fields.note}
              />
              <p className="mt-2 text-xs leading-4 text-muted">
                Catatan bersifat pribadi dan tidak akan dibagikan kepada pelanggan.
              </p>
            </section>

            <section className="pt-2">
              <h2 className="text-sm font-semibold text-ink" id="customer-tags-heading">
                Tag
              </h2>
              <div
                aria-labelledby="customer-tags-heading"
                className="mt-2 flex min-h-11 flex-wrap items-center gap-2 rounded-xl border border-line bg-white px-2.5 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus-within:border-[#767d76] focus-within:ring-2 focus-within:ring-accent/20"
                role="group"
              >
                {fields.tags.map((tag) => (
                  <span
                    className="inline-flex h-7 items-center gap-1 rounded-lg bg-[#f0f1f0] pl-2 text-xs text-ink"
                    key={tag}
                  >
                    {tag}
                    <button
                      aria-label={`Hapus tag ${tag}`}
                      className="grid size-6 place-items-center rounded-md text-muted hover:bg-white/70 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                      onClick={() =>
                        setFields((current) => ({
                          ...current,
                          tags: current.tags.filter((item) => item !== tag),
                        }))
                      }
                      type="button"
                    >
                      <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={12} strokeWidth={1.5} />
                    </button>
                  </span>
                ))}
                {tagEditing ? (
                  <input
                    aria-describedby={tagError ? "customer-tag-error" : undefined}
                    aria-invalid={Boolean(tagError)}
                    aria-labelledby="customer-tags-heading"
                    autoComplete="off"
                    autoFocus
                    className="h-8 min-w-24 flex-1 bg-transparent px-1 text-sm text-ink outline-none placeholder:text-muted max-md:text-base"
                    id="customer-tag-input"
                    maxLength={80}
                    onChange={(event) => {
                      setTagDraft(event.target.value);
                      setTagError("");
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addTag();
                      }
                      if (event.key === "Escape") {
                        setTagDraft("");
                        setTagError("");
                        setTagEditing(false);
                        tagAddButtonRef.current?.focus();
                      }
                    }}
                    placeholder="Cari atau tambahkan tag"
                    value={tagDraft}
                  />
                ) : null}
                <button
                  aria-label={tagEditing ? "Simpan tag" : "Tambah tag"}
                  className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg bg-[#f0f1f0] px-2.5 text-sm font-medium text-ink transition-colors hover:bg-[#e7e8e7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none"
                  disabled={tagEditing && !tagDraft.trim()}
                  onClick={() => {
                    if (tagEditing) {
                      addTag();
                    } else {
                      setTagDraft("");
                      setTagError("");
                      setTagEditing(true);
                    }
                  }}
                  ref={tagAddButtonRef}
                  type="button"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-4 place-items-center rounded-full border border-current"
                  >
                    <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={12} strokeWidth={1.5} />
                  </span>
                  {tagEditing ? "Simpan tag" : "Tambah tag"}
                </button>
              </div>
              {tagError ? (
                <p className="mt-1 text-xs text-[#a33535]" id="customer-tag-error" role="alert">
                  {tagError}
                </p>
              ) : null}
            </section>
          </aside>
        </form>
      </div>

      <Dialog
        buka={addressOpen}
        judul={fields.primaryAddress ? "Edit alamat utama" : "Tambah alamat utama"}
        onTutup={() => setAddressOpen(false)}
        footer={
          <>
            <button className={secondaryButtonClassName} onClick={() => setAddressOpen(false)} type="button">
              Batal
            </button>
            <button className={primaryButtonClassName} onClick={saveAddress} type="button">
              Simpan alamat
            </button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {([
            ["firstName", "Nama depan"],
            ["lastName", "Nama belakang"],
            ["company", "Perusahaan"],
            ["address", "Alamat"],
            ["apartment", "Apartemen, suite, dsb"],
            ["city", "Kota"],
            ["province", "Provinsi"],
            ["postalCode", "Kode pos"],
            ["phone", "Telepon"],
          ] as const).map(([field, label]) => (
            <label className={`block text-[13px] font-medium text-ink ${field === "address" || field === "apartment" ? "sm:col-span-2" : ""}`} htmlFor={`customer-address-${field}`} key={field}>
              {label}
              <input
                className={`${inputClassName} mt-1.5`}
                id={`customer-address-${field}`}
                maxLength={
                  field === "address"
                    ? 200
                    : field === "company" || field === "apartment"
                      ? 120
                      : field === "postalCode"
                        ? 24
                        : field === "phone"
                          ? 40
                          : 100
                }
                onChange={(event) => updateAddress(field, event.target.value)}
                value={addressDraft[field]}
              />
            </label>
          ))}
          <label className="block text-[13px] font-medium text-ink" htmlFor="customer-address-country">
            Negara/wilayah
            <DashboardSelect
              alignItemWithTrigger={false}
              className="mt-1.5 w-full"
              height={40}
              id="customer-address-country"
              label="Negara/wilayah"
              onChange={(value) => updateAddress("country", value)}
              options={["Indonesia"]}
              value={addressDraft.country}
            />
          </label>
        </div>
        {addressError ? <p className="mt-2 text-xs text-[#a33535]" role="alert">{addressError}</p> : null}
      </Dialog>
    </div>
  );
}
