"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Dialog } from "@/components/animate-ui/dialog";
import { DashboardSelect } from "../components/dashboard-select";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import {
  useMenuCatalog,
  type MenuRecord,
  type MenuService,
} from "./menu-catalog";
import { formatRupiah } from "./menu-utils";

type Fields = {
  name: string;
  description: string;
  categoryId: string;
  service: MenuService;
  price: string;
  portionLabel: string;
  available: boolean;
  imageDataUrl?: string;
};

const initialFields: Fields = {
  name: "",
  description: "",
  categoryId: "",
  service: "Keduanya",
  price: "",
  portionLabel: "1 porsi",
  available: true,
};

const inputClassName =
  "mt-1.5 h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20";
const noCategoryValue = "__tanpa-kategori__";

function fieldsFromMenu(menu: MenuRecord): Fields {
  return {
    name: menu.name,
    description: menu.description,
    categoryId: menu.categoryId,
    service: menu.service,
    price: String(menu.price),
    portionLabel: menu.portionLabel,
    available: menu.available,
    imageDataUrl: menu.imageDataUrl,
  };
}

export function MenuForm({ menuId }: { menuId?: string }) {
  const router = useRouter();
  const {
    addMenu,
    categories,
    locations,
    menus,
    ready,
    storageWarning,
    updateMenu,
  } = useMenuCatalog();
  const existing = menuId ? menus.find((menu) => menu.id === menuId) : undefined;
  const [fields, setFields] = useState<Fields>(initialFields);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imageError, setImageError] = useState("");
  const [discardOpen, setDiscardOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ready && existing) setFields(fieldsFromMenu(existing));
  }, [existing, ready]);

  function update<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
    setDirty(true);
    setErrors((current) => ({ ...current, [key]: "" }));
  }

  function pilihFoto(file: File | undefined) {
    if (!file) return;
    const allowedTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
    if (!allowedTypes.has(file.type)) {
      setImageError("Gunakan file PNG, JPG, atau WebP.");
      return;
    }
    if (file.size > 400 * 1024) {
      setImageError("Ukuran foto maksimal 400 KB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setImageError("Foto tidak bisa dibaca. Pilih file lain.");
        return;
      }
      update("imageDataUrl", reader.result);
      setImageError("");
    };
    reader.onerror = () => setImageError("Foto tidak bisa dibaca. Pilih file lain.");
    reader.readAsDataURL(file);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const price = Number(fields.price);
    if (!fields.name.trim()) nextErrors.name = "Masukkan nama menu.";
    else if (fields.name.trim().length > 120) {
      nextErrors.name = "Nama menu maksimal 120 karakter.";
    }
    if (!fields.portionLabel.trim()) {
      nextErrors.portionLabel = "Masukkan ukuran porsi.";
    }
    if (!Number.isSafeInteger(price) || price <= 0) {
      nextErrors.price = "Masukkan harga dalam rupiah, lebih dari 0.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      document.getElementById(`menu-field-${Object.keys(nextErrors)[0]}`)?.focus();
      return;
    }

    const values = {
      name: fields.name.trim(),
      description: fields.description.trim(),
      categoryId: fields.categoryId,
      service: fields.service,
      price,
      portionLabel: fields.portionLabel.trim(),
      available: fields.available,
      ...(fields.imageDataUrl ? { imageDataUrl: fields.imageDataUrl } : {}),
      stockByLocation:
        existing?.stockByLocation ??
        Object.fromEntries(locations.map((location) => [location.id, 0])),
    };

    if (menuId) {
      if (!updateMenu(menuId, values)) return;
    } else {
      addMenu(values);
    }
    setDirty(false);
    router.push("/dashboard/menu");
  }

  function kembali() {
    if (dirty) setDiscardOpen(true);
    else router.push("/dashboard/menu");
  }

  if (!ready) {
    return (
      <p className="px-5 py-10 text-center text-sm text-muted" role="status">
        Memuat menu…
      </p>
    );
  }

  if (menuId && !existing) {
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
          Kembali ke Menu
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1080px] px-5 py-8 sm:px-8 sm:py-10">
      <button
        className="rounded-md text-sm text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        onClick={kembali}
        type="button"
      >
        Kembali ke Menu
      </button>
      <header className="mt-4">
        <DashboardPageHeading
          icon={null}
          size="large"
          title={menuId ? "Edit menu" : "Tambah menu"}
        />
      </header>
      {storageWarning ? (
        <p
          className="mt-4 rounded-lg border border-[#ead8a6] bg-[#fff9e9] px-3 py-2 text-sm text-[#634b00]"
          role="alert"
        >
          {storageWarning}
        </p>
      ) : null}

      <form className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]" noValidate onSubmit={submit}>
        <div className="grid content-start gap-4">
          <section className="rounded-xl border border-line bg-white p-4 sm:p-5">
            <h2 className="text-sm font-semibold text-ink">Informasi menu</h2>
            <label className="mt-4 block text-[13px] font-medium text-ink" htmlFor="menu-field-name">
              Nama menu <span aria-hidden="true" className="text-[#a33535]">*</span>
              <input
                aria-describedby={errors.name ? "menu-name-error" : undefined}
                aria-invalid={Boolean(errors.name)}
                autoComplete="off"
                className={inputClassName}
                id="menu-field-name"
                maxLength={120}
                onChange={(event) => update("name", event.target.value)}
                required
                value={fields.name}
              />
            </label>
            {errors.name ? (
              <p className="mt-1 text-xs text-[#a33535]" id="menu-name-error">
                {errors.name}
              </p>
            ) : null}

            <label className="mt-4 block text-[13px] font-medium text-ink" htmlFor="menu-field-description">
              Deskripsi
              <textarea
                className={`${inputClassName} h-auto min-h-24 resize-none py-2.5 leading-5`}
                id="menu-field-description"
                maxLength={1200}
                onChange={(event) => update("description", event.target.value)}
                placeholder="Jelaskan isi hidangan atau paket"
                rows={4}
                value={fields.description}
              />
            </label>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block text-[13px] font-medium text-ink" htmlFor="menu-field-categoryId">
                Kategori
                <DashboardSelect
                  className={inputClassName}
                  id="menu-field-categoryId"
                  label="Kategori menu"
                  onChange={(value) =>
                    update("categoryId", value === noCategoryValue ? "" : value)
                  }
                  options={[
                    { value: noCategoryValue, label: "Tanpa kategori" },
                    ...categories.map((category) => ({
                      value: category.id,
                      label: category.name,
                    })),
                  ]}
                  value={fields.categoryId || noCategoryValue}
                />
              </label>
              <label className="block text-[13px] font-medium text-ink" htmlFor="menu-field-portionLabel">
                Ukuran porsi <span aria-hidden="true" className="text-[#a33535]">*</span>
                <input
                  aria-describedby={errors.portionLabel ? "menu-portion-error" : undefined}
                  aria-invalid={Boolean(errors.portionLabel)}
                  className={inputClassName}
                  id="menu-field-portionLabel"
                  maxLength={120}
                  onChange={(event) => update("portionLabel", event.target.value)}
                  required
                  value={fields.portionLabel}
                />
              </label>
            </div>
            {errors.portionLabel ? (
              <p className="mt-1 text-xs text-[#a33535]" id="menu-portion-error">
                {errors.portionLabel}
              </p>
            ) : null}
          </section>

          <section className="rounded-xl border border-line bg-white p-4 sm:p-5">
            <h2 className="text-sm font-semibold text-ink">Harga dan layanan</h2>
            <label className="mt-4 block max-w-sm text-[13px] font-medium text-ink" htmlFor="menu-field-price">
              Harga (Rp) <span aria-hidden="true" className="text-[#a33535]">*</span>
              <input
                aria-describedby={errors.price ? "menu-price-error" : undefined}
                aria-invalid={Boolean(errors.price)}
                className={inputClassName}
                id="menu-field-price"
                inputMode="numeric"
                min="1"
                onChange={(event) => update("price", event.target.value)}
                required
                step="1"
                type="number"
                value={fields.price}
              />
            </label>
            {errors.price ? (
              <p className="mt-1 text-xs text-[#a33535]" id="menu-price-error">
                {errors.price}
              </p>
            ) : null}
            {Number(fields.price) > 0 ? (
              <p className="mt-1 text-xs text-muted">
                Pratinjau: {formatRupiah(Number(fields.price))}
              </p>
            ) : null}

            <fieldset className="mt-5">
              <legend className="text-[13px] font-medium text-ink">Tersedia untuk layanan</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {(["Langganan", "Acara", "Keduanya"] as const).map((service) => (
                  <label
                    className={`inline-flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-sm ${
                      fields.service === service
                        ? "border-[#506c56] bg-[#f4f8f4] text-ink"
                        : "border-line text-muted hover:bg-[#f7f8f7]"
                    }`}
                    key={service}
                  >
                    <input
                      checked={fields.service === service}
                      className="accent-[#35684a]"
                      name="menu-service"
                      onChange={() => update("service", service)}
                      type="radio"
                      value={service}
                    />
                    {service}
                  </label>
                ))}
              </div>
            </fieldset>
          </section>
        </div>

        <aside className="grid content-start gap-4">
          <section className="rounded-xl border border-line bg-white p-4">
            <h2 className="text-sm font-semibold text-ink">Foto menu</h2>
            {fields.imageDataUrl ? (
              <div className="mt-3 flex items-center gap-3">
                <Image
                  alt={`Pratinjau foto ${fields.name || "menu"}`}
                  className="size-16 rounded-lg object-cover"
                  height={64}
                  src={fields.imageDataUrl}
                  unoptimized
                  width={64}
                />
                <button
                  className="text-xs font-medium text-muted underline hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
                  onClick={() => {
                    update("imageDataUrl", undefined);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  type="button"
                >
                  Hapus foto
                </button>
              </div>
            ) : (
              <label className="mt-3 flex min-h-24 cursor-pointer flex-col justify-center rounded-lg border border-dashed border-[#bfc7bf] px-3 text-center hover:bg-[#fafbfa]">
                <span className="text-sm font-medium text-ink">Pilih foto</span>
                <span className="mt-1 text-xs leading-4 text-muted">
                  PNG, JPG, atau WebP. Maksimal 400 KB, disimpan di browser ini.
                </span>
                <input
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={(event) => pilihFoto(event.target.files?.[0])}
                  ref={fileInputRef}
                  type="file"
                />
              </label>
            )}
            {imageError ? (
              <p className="mt-2 text-xs text-[#a33535]" role="alert">
                {imageError}
              </p>
            ) : null}
          </section>

          <section className="rounded-xl border border-line bg-white p-4">
            <h2 className="text-sm font-semibold text-ink">Status menu</h2>
            <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-sm text-ink">
              <input
                checked={fields.available}
                className="mt-0.5 size-4 accent-[#35684a]"
                onChange={(event) => update("available", event.target.checked)}
                type="checkbox"
              />
              <span>
                <span className="block font-medium">Aktif</span>
                <span className="mt-0.5 block text-xs leading-4 text-muted">
                  Menu aktif bisa dipilih saat menyusun draf pesanan.
                </span>
              </span>
            </label>
          </section>
        </aside>

        <div className="flex flex-wrap justify-end gap-2 lg:col-span-2">
          <button
            className="inline-flex h-9 items-center justify-center rounded-full border border-line bg-white px-4 text-sm font-medium text-ink hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            onClick={kembali}
            type="button"
          >
            Batal
          </button>
          <button
            className="inline-flex h-9 items-center justify-center rounded-full bg-black px-4 text-sm font-medium text-white hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!ready}
            type="submit"
          >
            {menuId ? "Simpan perubahan" : "Simpan menu"}
          </button>
        </div>
      </form>

      {discardOpen ? (
        <Dialog
          buka
          judul="Buang perubahan?"
          onTutup={() => setDiscardOpen(false)}
          footer={
            <>
              <button
                className="inline-flex h-8 items-center justify-center rounded-full border border-line bg-white px-3 text-sm font-medium text-ink hover:bg-[#f5f7f5]"
                onClick={() => setDiscardOpen(false)}
                type="button"
              >
                Lanjut edit
              </button>
              <button
                className="inline-flex h-8 items-center justify-center rounded-full bg-black px-3 text-sm font-medium text-white hover:bg-[#303030]"
                onClick={() => router.push("/dashboard/menu")}
                type="button"
              >
                Buang perubahan
              </button>
            </>
          }
        >
          <p className="text-sm leading-5 text-muted">
            Perubahan yang belum disimpan akan hilang.
          </p>
        </Dialog>
      ) : null}
    </div>
  );
}
