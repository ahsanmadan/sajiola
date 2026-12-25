"use client";

import { HierarchyIcon, RiceBowl01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState, type FormEvent } from "react";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { MenuNavigation } from "./menu-navigation";
import { useMenuCatalog } from "./menu-catalog";

export function MenuCategories() {
  const {
    addCategory,
    categories,
    menus,
    notice,
    ready,
    storageWarning,
  } = useMenuCatalog();
  const [name, setName] = useState("");
  const [error, setError] = useState("");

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
    setName("");
    setError("");
  }

  return (
    <div className="px-5 py-8 sm:px-8 sm:py-10">
      <header>
        <DashboardPageHeading
          icon={
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={HierarchyIcon}
              size={20}
              strokeWidth={1.5}
            />
          }
          title="Kategori menu"
        />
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

      <section className="mt-5 rounded-xl border border-line bg-white">
        <div className="border-b border-line px-4 py-4 sm:px-5">
          <h2 className="text-sm font-semibold text-ink">Tambah kategori</h2>
          <p className="mt-1 text-sm leading-5 text-muted">
            Kelompokkan menu agar lebih mudah ditemukan saat menyusun pesanan.
          </p>
          <form
            className="mt-4 flex flex-col gap-2 sm:flex-row"
            noValidate
            onSubmit={submit}
          >
            <label className="min-w-0 flex-1 text-[13px] font-medium text-ink" htmlFor="kategori-menu-name">
              Nama kategori
              <input
                aria-describedby={error ? "kategori-menu-error" : undefined}
                aria-invalid={Boolean(error)}
                autoComplete="off"
                className="mt-1.5 h-9 w-full rounded-lg border border-line px-3 text-sm font-normal text-ink outline-none focus-visible:border-[#767d76] focus-visible:ring-2 focus-visible:ring-accent/20"
                id="kategori-menu-name"
                maxLength={80}
                onChange={(event) => {
                  setName(event.target.value);
                  setError("");
                }}
                value={name}
              />
            </label>
            <button
              className="mt-auto inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-black px-4 text-sm font-medium text-white hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-32"
              disabled={!ready || !name.trim()}
              type="submit"
            >
              Tambah kategori
            </button>
          </form>
          {error ? (
            <p className="mt-2 text-xs text-[#a33535]" id="kategori-menu-error" role="alert">
              {error}
            </p>
          ) : null}
        </div>

        {!ready ? (
          <p className="px-4 py-8 text-center text-sm text-muted" role="status">
            Memuat kategori…
          </p>
        ) : categories.length === 0 ? (
          <div className="grid justify-items-center gap-2 px-6 py-10 text-center">
            <HugeiconsIcon
              aria-hidden="true"
              color="currentColor"
              icon={RiceBowl01Icon}
              size={24}
              strokeWidth={1.5}
            />
            <h3 className="text-sm font-semibold text-ink">Belum ada kategori</h3>
            <p className="max-w-sm text-sm leading-5 text-muted">
              Tambahkan kategori di atas, lalu pilih saat membuat menu.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[440px] border-separate border-spacing-0 text-left text-[13px]">
              <caption className="sr-only">Kategori menu Sajiola</caption>
              <thead>
                <tr className="bg-[#f8f9f8] text-muted">
                  <th className="px-4 py-3 font-medium" scope="col">
                    Kategori
                  </th>
                  <th className="px-4 py-3 text-right font-medium" scope="col">
                    Jumlah menu
                  </th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <th className="border-t border-line px-4 py-3 font-medium text-ink" scope="row">
                      {category.name}
                    </th>
                    <td className="border-t border-line px-4 py-3 text-right text-muted">
                      {menus.filter((menu) => menu.categoryId === category.id).length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
