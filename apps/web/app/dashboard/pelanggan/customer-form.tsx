"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import {
  Add01Icon,
  ArrowLeft01Icon,
  Cancel01Icon,
  PencilEdit02Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { DashboardSelect } from "../components/dashboard-select";
import {
  gayaBungkusSatuan,
  gayaIsianSatuan,
  gayaJudulBagian,
  gayaLabelNama,
  gayaNama,
  gayaSatuan,
  gayaTombolIkon,
  gayaTombolLain,
  gayaTombolUtama,
  LingkaranInisial,
} from "../components/bagian-formulir";
import { PanelSamping } from "../components/panel-samping";
import { gayaIsian } from "../pengaturan/components/potongan";
import {
  isValidCustomerPhone,
  useCustomerCatalog,
  type CustomerAddress,
  type CustomerFields,
  type CustomerRecord,
  type CustomerTaxSetting,
} from "./customer-catalog";
import { KapsulSimpan } from "../components/kapsul-simpan";
import { RangkaFormulir } from "../components/rangka";

export const emptyCustomer: CustomerFields = {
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

/** Judul dan penjelasan di kiri, isian di kanan, tanpa kartu. */
function Bagian({
  id,
  judul,
  keterangan,
  children,
}: {
  id?: string;
  judul: string;
  keterangan: string;
  children: ReactNode;
}) {
  return (
    <section className="grid grid-cols-1 gap-x-12 gap-y-4 border-t border-line py-7 lg:grid-cols-[240px_minmax(0,1fr)]">
      <div>
        <h2 className={gayaJudulBagian} id={id}>
          {judul}
        </h2>
        <p className="mt-0.5 text-[13px] leading-5 text-muted">{keterangan}</p>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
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
  const terisiUntuk = useRef(customerId);
  const alamatTombolRef = useRef<HTMLButtonElement>(null);
  const alamatBukaSebelumnya = useRef(false);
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
    if (alamatBukaSebelumnya.current && !addressOpen) alamatTombolRef.current?.focus();
    alamatBukaSebelumnya.current = addressOpen;
  }, [addressOpen]);

  const dirty =
    initialized && JSON.stringify(fields) !== JSON.stringify(initialFields);

  useEffect(() => {
    if (!ready) return;
    // Daftar bisa berubah dari tab lain, ketikan yang belum disimpan tidak boleh terhapus.
    if (dirty && terisiUntuk.current === customerId) return;
    terisiUntuk.current = customerId;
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
  }, [customerId, customers, dirty, ready]);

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
    // Sudah tersimpan, jadi formulir diisi ulang dan klik kedua tidak menambah orang yang sama.
    setInitialFields(fields);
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
    return <RangkaFormulir label="Memuat pelanggan" samping={false} />;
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

  const emailKosong = !fields.email.trim();
  const teleponKosong = !fields.phone.trim();
  const alasanIzin =
    emailKosong && teleponKosong
      ? "Isi email atau nomor telepon untuk mencatatnya."
      : emailKosong
        ? "Isi email untuk mencatat persetujuan email."
        : teleponKosong
          ? "Isi nomor telepon untuk mencatat persetujuan SMS dan WhatsApp."
          : "";

  return (
    <div className="px-5 pb-8 sm:px-4 sm:pb-8">
      <KapsulSimpan
        form="customer-form"
        goyang={saveBarShakeKey}
        onBuang={() => {
          setFields(cloneFields(initialFields));
          setErrors({});
          setFormError("");
        }}
        tampil={dirty}
      />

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

      {storageWarning ? (
        <div className="mx-auto mt-5 w-full max-w-[1320px] sm:px-6">
          <p className="rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]" role="alert">
            {storageWarning}
          </p>
        </div>
      ) : null}

      <form
        className="mx-auto mt-5 w-full max-w-[1120px] sm:px-6"
        id="customer-form"
        noValidate
        onSubmit={submit}
      >
          <div className="flex items-start gap-2 pb-7 sm:gap-4">
            <LingkaranInisial nama={displayName(fields)} />
            <div className="min-w-0 flex-1">
              <p className={gayaLabelNama}>Nama pelanggan</p>
              <div className="mt-1 grid grid-cols-1 gap-y-2 sm:grid-cols-2 sm:gap-x-6">
                <div className="min-w-0">
                  <label className="sr-only" htmlFor="customer-first-name">
                    Nama depan
                  </label>
                  <input
                    aria-describedby={errors.firstName ? "customer-first-name-error" : undefined}
                    aria-invalid={Boolean(errors.firstName)}
                    autoComplete="given-name"
                    className={gayaNama}
                    id="customer-first-name"
                    maxLength={80}
                    onChange={(event) => updateContact("firstName", event.target.value)}
                    placeholder="Nama depan"
                    value={fields.firstName}
                  />
                  {errors.firstName ? (
                    <span className="mt-1 block text-xs text-[#a33535]" id="customer-first-name-error" role="alert">
                      {errors.firstName}
                    </span>
                  ) : null}
                </div>
                <div className="min-w-0">
                  <label className="sr-only" htmlFor="customer-last-name">
                    Nama belakang
                  </label>
                  <input
                    aria-describedby={errors.lastName ? "customer-last-name-error" : undefined}
                    aria-invalid={Boolean(errors.lastName)}
                    autoComplete="family-name"
                    className={gayaNama}
                    id="customer-last-name"
                    maxLength={80}
                    onChange={(event) => updateContact("lastName", event.target.value)}
                    placeholder="Nama belakang"
                    value={fields.lastName}
                  />
                  {errors.lastName ? (
                    <span className="mt-1 block text-xs text-[#a33535]" id="customer-last-name-error" role="alert">
                      {errors.lastName}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          <Bagian judul="Kontak" keterangan="Isi minimal nama, email, atau nomor telepon.">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="min-w-0">
                  <label className="block text-[13px] font-medium text-ink" htmlFor="customer-email">
                    Email
                  </label>
                  <input
                    aria-describedby={errors.email ? "customer-email-error" : undefined}
                    aria-invalid={Boolean(errors.email)}
                    autoComplete="email"
                    className={`mt-1.5 ${gayaIsian}`}
                    id="customer-email"
                    maxLength={254}
                    onChange={(event) => updateContact("email", event.target.value)}
                    type="email"
                    value={fields.email}
                  />
                  {errors.email ? (
                    <span className="mt-1 block text-xs text-[#a33535]" id="customer-email-error" role="alert">
                      {errors.email}
                    </span>
                  ) : null}
                </div>
                <div className="min-w-0">
                  <label className="block text-[13px] font-medium text-ink" htmlFor="customer-phone">
                    Nomor telepon
                  </label>
                  <div className={`mt-1.5 ${gayaBungkusSatuan}`}>
                    <span className={`${gayaSatuan} border-r`}>{fields.phoneCountryCode}</span>
                    <input
                      aria-describedby={errors.phone ? "customer-phone-error" : undefined}
                      aria-invalid={Boolean(errors.phone)}
                      autoComplete="tel-national"
                      className={gayaIsianSatuan}
                      id="customer-phone"
                      inputMode="tel"
                      maxLength={40}
                      onChange={(event) => updateContact("phone", event.target.value)}
                      type="tel"
                      value={fields.phone}
                    />
                  </div>
                  {errors.phone ? (
                    <p className="mt-1 text-xs text-[#a33535]" id="customer-phone-error" role="alert">
                      {errors.phone}
                    </p>
                  ) : null}
                </div>
              </div>

          </Bagian>

          <Bagian
            judul="Pemasaran"
            keterangan="Minta izin pelanggan sebelum mencatat persetujuan. Persetujuan ini tidak mengirim pesan."
          >
                <fieldset className="grid gap-2">
                  <legend className="text-[13px] font-medium text-ink">
                    Pelanggan setuju menerima pemasaran lewat
                  </legend>
                  <div className="flex flex-wrap items-center gap-x-5">
                    {([
                      ["email", "Email"],
                      ["sms", "SMS"],
                      ["whatsapp", "WhatsApp"],
                    ] as const).map(([channel, label]) => {
                      const disabled = channel === "email" ? emailKosong : teleponKosong;
                      return (
                        <label className="flex min-h-8 items-center gap-2 text-sm text-ink max-md:min-h-10" key={channel}>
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
                  {alasanIzin ? <p className="text-xs leading-4 text-muted">{alasanIzin}</p> : null}
                </fieldset>
          </Bagian>

          <Bagian judul="Alamat utama" keterangan="Alamat untuk pengantaran pesanan pelanggan ini.">
            {fields.primaryAddress ? (
              <div className="flex items-start gap-3">
                <address className="min-w-0 flex-1 text-sm leading-5 text-ink not-italic">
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
                <button
                  aria-label="Edit alamat"
                  className={gayaTombolIkon}
                  onClick={openAddress}
                  ref={alamatTombolRef}
                  type="button"
                >
                  <HugeiconsIcon aria-hidden="true" icon={PencilEdit02Icon} size={16} strokeWidth={1.5} />
                </button>
              </div>
            ) : (
              <button
                className={`${gayaTombolLain} gap-2`}
                onClick={openAddress}
                ref={alamatTombolRef}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={Add01Icon} size={16} strokeWidth={1.5} />
                Tambah alamat
              </button>
            )}
          </Bagian>

          <Bagian
            judul="Pajak"
            keterangan="Disimpan untuk profil saja dan belum mengubah perhitungan pajak pesanan."
          >
              <label className="block max-w-[420px] text-[13px] font-medium text-ink" htmlFor="customer-tax-setting">
                Pengaturan pajak
                <DashboardSelect
                  alignItemWithTrigger={false}
                  className="mt-1.5 w-full max-md:!h-10"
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
          </Bagian>


          <Bagian judul="Catatan" keterangan="Bersifat pribadi, tidak dibagikan kepada pelanggan.">
            <label className="sr-only" htmlFor="customer-note">
              Catatan pribadi
            </label>
            <textarea
              className="field-sizing-content min-h-20 w-full resize-none rounded-[10px] border border-[#d8d8d8] bg-white px-3 py-2 text-sm text-ink outline-none focus:border-[#111] focus:ring-2 focus:ring-[#111]/10 max-md:text-base"
              id="customer-note"
              maxLength={2000}
              onChange={(event) => setFields((current) => ({ ...current, note: event.target.value }))}
              value={fields.note}
            />
          </Bagian>

          <Bagian id="customer-tags-heading" judul="Tag" keterangan="Untuk mengelompokkan dan mencari pelanggan.">
            <div
              aria-labelledby="customer-tags-heading"
              className="flex min-h-11 flex-wrap items-center gap-2 rounded-xl border border-line bg-white px-2.5 py-2 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus-within:border-[#767d76] focus-within:ring-2 focus-within:ring-accent/20"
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
          </Bagian>

          {formError ? (
            <p className="text-sm text-[#a33535]" role="alert">
              {formError}
            </p>
          ) : null}
      </form>

      <PanelSamping
        buka={addressOpen}
        judul={fields.primaryAddress ? "Edit alamat utama" : "Tambah alamat utama"}
        onTutup={() => setAddressOpen(false)}
        footer={
          <>
            <button className={gayaTombolLain} onClick={() => setAddressOpen(false)} type="button">
              Batal
            </button>
            <button className={gayaTombolUtama} onClick={saveAddress} type="button">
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
                className={`${gayaIsian} mt-1.5`}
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
          <div className="block text-[13px] font-medium text-ink">
            <p className="text-xs leading-4 font-normal text-muted">Negara/wilayah</p>
            <p className="mt-1.5 flex h-10 items-center text-sm font-normal text-ink">{addressDraft.country}</p>
          </div>
        </div>
        {addressError ? <p className="mt-2 text-xs text-[#a33535]" role="alert">{addressError}</p> : null}
      </PanelSamping>
    </div>
  );
}
