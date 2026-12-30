"use client";

import { Check } from "@phosphor-icons/react";
import Image from "next/image";
import { useState } from "react";
import {
  fokus,
  isian,
  judul,
  tombolGelap,
} from "../../_pelanggan/gaya";
import { Lembar } from "../../_pelanggan/lembar";
import {
  formatRupiah,
  type ItemKeranjang,
  type MenuKatalog,
} from "./data-toko";
import { PengaturPorsi } from "./pengatur-porsi";
import { Hidangan, warnaLayanan } from "./petak-menu";

const saran = (menu: MenuKatalog) =>
  [
    ...new Set([
      menu.minimalPorsi,
      ...(menu.layanan === "Katering Acara" ? [50, 100] : [10, 20]),
    ]),
  ].filter((n) => n >= menu.minimalPorsi);

/** Semua foto menu digeser mendatar; penunjuk mengikuti posisi geser. */
function DeretFoto({ menu }: { menu: MenuKatalog }) {
  const lain = menu.fotoLain ?? [];
  const jumlah = lain.length + 1;
  const [indeks, setIndeks] = useState(0);

  return (
    <div className="relative w-full">
      <div
        aria-label={`Foto ${menu.nama}, geser untuk melihat lainnya`}
        className={`flex h-52 w-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] md:h-72 ${fokus} focus-visible:-outline-offset-4`}
        onScroll={(e) =>
          setIndeks(
            Math.min(
              jumlah - 1,
              Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth),
            ),
          )
        }
        role="region"
        tabIndex={0}
      >
        <div className="relative w-full shrink-0 snap-center">
          {menu.foto && menu.gambar ? (
            <Image
              alt={menu.altGambar}
              className="object-cover"
              fill
              sizes="(min-width: 768px) 30rem, 100vw"
              src={menu.gambar}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-60 self-center md:w-80">
                <Hidangan menu={menu} sizes="320px" />
              </div>
            </div>
          )}
        </div>
        {lain.map((src, n) => (
          <div className="relative w-full shrink-0 snap-center" key={n}>
            <Image
              alt=""
              className="object-cover"
              fill
              sizes="(min-width: 768px) 30rem, 100vw"
              src={src}
            />
          </div>
        ))}
      </div>
      <span
        aria-hidden="true"
        className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-[0.875rem] font-semibold tabular-nums text-(--t-tinta)"
      >
        {indeks + 1}/{jumlah}
      </span>
    </div>
  );
}

export function LembarMenu({
  menu,
  ada,
  buka,
  menerima,
  onTutup,
  onSimpan,
}: {
  menu: MenuKatalog;
  ada?: ItemKeranjang;
  buka: boolean;
  /** Salah bila toko sedang tidak menerima pesanan. */
  menerima: boolean;
  onTutup: () => void;
  onSimpan: (item: ItemKeranjang) => void;
}) {
  const [porsi, setPorsi] = useState(ada?.jumlahPorsi ?? menu.minimalPorsi);
  const [catatan, setCatatan] = useState(ada?.catatan ?? "");

  return (
    <Lembar
      atas={
        <div
          className={`flex h-52 justify-center overflow-hidden md:h-72 ${warnaLayanan[menu.layanan][0]}`}
        >
          {menu.fotoLain?.length ? (
            <DeretFoto menu={menu} />
          ) : menu.foto && menu.gambar ? (
            <div className="relative w-full">
              <Image
                alt={menu.altGambar}
                className="object-cover"
                fill
                sizes="(min-width: 768px) 30rem, 100vw"
                src={menu.gambar}
              />
            </div>
          ) : (
            <div className="w-60 self-center md:w-80">
              <Hidangan menu={menu} sizes="320px" />
            </div>
          )}
        </div>
      }
      buka={buka}
      judul={menu.nama}
      kaki={
        menerima ? (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p aria-live="polite">
            <span className="block text-[0.9375rem]">{porsi} porsi</span>
            <span className={`${judul} text-[1.5rem] leading-tight`}>
              {formatRupiah(menu.hargaPerPorsi * porsi)}
            </span>
          </p>
          <button
            className={`${tombolGelap} whitespace-nowrap max-sm:grow max-sm:px-4`}
            onClick={() =>
              onSimpan({
                menuId: menu.id,
                jumlahPorsi: porsi,
                catatan: catatan.trim(),
              })
            }
            type="button"
          >
            {ada ? "Simpan perubahan" : "Tambah ke keranjang"}
          </button>
        </div>
        ) : (
          <p>
            <span className={`${judul} block text-[1.5rem] leading-tight`}>
              {formatRupiah(menu.hargaPerPorsi)} {menu.labelPorsi}
            </span>
            Toko ini belum menerima pesanan baru.
          </p>
        )
      }
      onTutup={onTutup}
    >
      <p className="mt-2 text-[1.0625rem] leading-relaxed">{menu.ringkasan}</p>
      <ul className="mt-5 grid gap-2">
        {menu.isiPaket.map((isi) => (
          <li className="flex items-start gap-3" key={isi}>
            <Check
              aria-hidden="true"
              className="mt-1 shrink-0"
              size={18}
              weight="bold"
            />
            {isi}
          </li>
        ))}
      </ul>

      {menerima ? (
        <>
      <label className="mt-7 block font-semibold" htmlFor="porsi-menu">
        Berapa porsi?
        {menu.minimalPorsi > 1 ? ` Minimal ${menu.minimalPorsi}.` : ""}
      </label>
      <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <PengaturPorsi
          id="porsi-menu"
          minimal={menu.minimalPorsi}
          nama={menu.nama}
          nilai={porsi}
          onUbah={setPorsi}
        />
        <div className="flex gap-2">
          {saran(menu).map((n) => (
            <button
              aria-label={`${n} porsi`}
              aria-pressed={porsi === n}
              className={`h-12 min-w-12 cursor-pointer rounded-xl border-2 border-(--t-garis) px-3 font-semibold tabular-nums hover:bg-(--t-samar) aria-pressed:border-(--t-tinta) aria-pressed:bg-(--t-tinta) aria-pressed:text-white ${fokus}`}
              key={n}
              onClick={() => setPorsi(n)}
              type="button"
            >
              {n}
            </button>
          ))}
        </div>
      </div>
      {menu.layanan === "Langganan" ? (
        <p className="mt-3 text-[0.9375rem]">
          Cukup untuk {porsi} hari kerja bila satu porsi sehari.
        </p>
      ) : null}

      <label className="mt-7 block font-semibold" htmlFor="catatan-menu">
        Alergi atau pantangan (boleh kosong)
      </label>
      <input
        className={`${isian} mt-2.5`}
        id="catatan-menu"
        maxLength={200}
        onChange={(e) => setCatatan(e.target.value)}
        placeholder="Contoh: tanpa kacang"
        value={catatan}
      />
        </>
      ) : null}
    </Lembar>
  );
}
