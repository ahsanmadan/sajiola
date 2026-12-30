"use client";

import { ArrowRight, Plus } from "@phosphor-icons/react";
import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { fokus, judul } from "../../_pelanggan/gaya";
import { formatRupiah, type MenuKatalog } from "./data-toko";
import { Hidangan, labelLayanan } from "./petak-menu";

const tombolBulat = `z-2 inline-flex h-11 cursor-pointer items-center rounded-full bg-white font-semibold text-(--t-tinta) shadow-[0_2px_12px_color-mix(in_srgb,var(--t-tinta)_24%,transparent)] ${fokus}`;
// Dengan tetikus, tombol baru muncul saat kartunya disorot. Di layar sentuh selalu ada.
const munculSaatDisorot =
  "transition-[opacity,translate,background-color] duration-300 pointer-fine:not-group-hover:not-group-focus-within:translate-y-2 pointer-fine:not-group-hover:not-group-focus-within:opacity-0";

/**
 * Kartu menu bergaya etalase. Saat disorot, foto berikutnya membuka sebagai
 * lingkaran dari letak kursor, lalu menutup ke arah kursor pergi.
 */
export function KartuGaleri({
  menu,
  porsi,
  foto,
  sizes,
  onBuka,
  onTambah,
}: {
  menu: MenuKatalog;
  /** Jumlah porsi yang sudah ada di keranjang. */
  porsi: number;
  /** Kelas perbandingan sisi bidang foto, dari `lebarGaleri`. */
  foto: string;
  sizes: string;
  onBuka: () => void;
  /** Menambah porsi minimal tanpa membuka lembar. Kosong bila toko tutup. */
  onTambah?: (foto: HTMLElement) => void;
}) {
  const bidang = useRef<HTMLDivElement>(null);
  const [tampil, setTampil] = useState(0);
  const lain = menu.fotoLain ?? [];
  const jumlah = lain.length + 1;

  function buka(ke: number, e?: PointerEvent) {
    const kotak = bidang.current?.getBoundingClientRect();
    if (kotak) {
      bidang.current?.style.setProperty(
        "--letak",
        e
          ? `${e.clientX - kotak.x}px ${e.clientY - kotak.y}px`
          : "50% 50%",
      );
    }
    setTampil(ke);
  }

  return (
    <article
      className={`group relative flex min-w-0 flex-col bg-(--t-samar)`}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) buka(0);
      }}
      onFocus={(e) => {
        if (jumlah > 1 && tampil === 0 && e.target.matches(":focus-visible")) buka(1);
      }}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse" && jumlah > 1) buka(1, e);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") buka(0, e);
      }}
    >
      <div
        className={`relative overflow-clip [--letak:50%_50%] ${foto}`}
        ref={bidang}
      >
        {menu.foto && menu.gambar ? (
          <Image
            alt=""
            className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.06]"
            fill
            sizes={sizes}
            src={menu.gambar}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center">
            <div className="aspect-square h-[84%] max-w-[88%] transition-transform duration-[0.9s] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-[1.07] group-hover:-rotate-3">
              <Hidangan hias menu={menu} sizes={sizes} />
            </div>
          </div>
        )}
        {lain.map((src, n) => (
          <div
            className={`absolute inset-0 transition-[clip-path] duration-[0.75s] ease-[cubic-bezier(0.3,0.7,0.1,1)] ${
              n < tampil
                ? "[clip-path:circle(150%_at_var(--letak))]"
                : "[clip-path:circle(0%_at_var(--letak))]"
            }`}
            key={src}
          >
            <Image
              alt=""
              className={`object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(0.2,0.8,0.2,1)] ${n < tampil ? "scale-100" : "scale-[1.2]"}`}
              fill
              sizes={sizes}
              src={src}
            />
          </div>
        ))}
        {jumlah > 1 ? (
          <button
            aria-label={`Foto ${menu.nama} berikutnya, sekarang foto ${tampil + 1} dari ${jumlah}`}
            className={`absolute top-1.5 right-1.5 z-2 grid size-11 min-w-fit cursor-pointer place-items-center rounded-full md:top-2 md:right-2 ${fokus} ${munculSaatDisorot}`}
            onClick={() => buka((tampil + 1) % jumlah)}
            type="button"
          >
            <span className="flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-[0.875rem] font-semibold text-(--t-tinta) tabular-nums transition-colors [button:hover>&]:bg-(--t-acara)">
              {tampil + 1}/{jumlah}
              <ArrowRight
                aria-hidden="true"
                className="max-md:hidden"
                size={14}
                weight="bold"
              />
            </span>
          </button>
        ) : null}
        {porsi > 0 ? (
          <button
            aria-label={`Ubah porsi ${menu.nama}, sekarang ${porsi} porsi`}
            className={`absolute right-3 bottom-3 bg-(--t-acara) px-4 hover:bg-white ${tombolBulat}`}
            onClick={onBuka}
            type="button"
          >
            {porsi} porsi
          </button>
        ) : onTambah ? (
          <button
            aria-label={`Tambah ${menu.minimalPorsi} porsi ${menu.nama} ke keranjang`}
            className={`group/tambah absolute right-3 bottom-3 hover:bg-(--t-acara) focus-visible:bg-(--t-acara) ${tombolBulat} ${munculSaatDisorot}`}
            onClick={() => bidang.current && onTambah(bidang.current)}
            type="button"
          >
            <span className="grid grid-cols-[0fr] transition-[grid-template-columns] duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover/tambah:grid-cols-[1fr] group-focus-visible/tambah:grid-cols-[1fr]">
              <span className="overflow-hidden whitespace-nowrap">
                <span className="block pl-4">Tambah {menu.minimalPorsi} porsi</span>
              </span>
            </span>
            <span className="grid size-11 place-items-center">
              <Plus
                aria-hidden="true"
                className="transition-transform duration-300 group-hover/tambah:rotate-90"
                size={18}
                weight="bold"
              />
            </span>
          </button>
        ) : null}
      </div>
      <div className="flex gap-x-5 gap-y-1.5 px-[clamp(0.875rem,1.4vw,1.5rem)] pt-4 pb-5 max-md:flex-col md:justify-between">
        <div className="min-w-0">
          <h3
            className={`${judul} text-[clamp(1.0625rem,1.45vw,1.5rem)] leading-[1.1] break-words`}
          >
            <button
              className={`cursor-pointer bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-[position:0_100%] bg-no-repeat pb-0.5 text-left transition-[background-size] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:bg-[length:100%_2px] after:absolute after:inset-0 after:z-1 focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:-outline-offset-4 focus-visible:after:outline-(--t-tinta)`}
              onClick={onBuka}
              type="button"
            >
              {menu.nama}
            </button>
          </h3>
          <p className="mt-1 text-[0.9375rem] leading-snug">
            {labelLayanan[menu.layanan]}
            {menu.minimalPorsi > 1 ? `, minimal ${menu.minimalPorsi} porsi` : ""}
          </p>
        </div>
        <p className="shrink-0 text-[1rem] leading-snug font-semibold md:text-right">
          {formatRupiah(menu.hargaPerPorsi)}
          <span className="block text-[0.9375rem] font-normal">
            {menu.labelPorsi}
          </span>
        </p>
      </div>
    </article>
  );
}

/**
 * Lebar tiap kartu supaya semua baris penuh sampai tepi. Kelebihan tempat di
 * baris tiga kolom diisi dengan melebarkan kartu pertama dan keempat.
 */
export function lebarGaleri(jumlah: number, n: number) {
  const kurang = (3 - (jumlah % 3)) % 3;
  const lebarBesar =
    jumlah === 1
      ? "lg:col-span-3"
      : (n === 0 && kurang > 0) || (n === 3 && kurang === 2)
        ? "lg:col-span-2"
        : "";
  const lebarSedang = n === 0 && jumlah % 2 === 1 ? "col-span-2" : "";
  return {
    kartu: `${lebarSedang} ${lebarBesar || (lebarSedang ? "lg:col-span-1" : "")}`,
    foto: `${lebarSedang ? "aspect-[2/1]" : "aspect-square"} ${
      jumlah === 1
        ? "lg:aspect-[5/2]"
        : lebarBesar
          ? "lg:aspect-auto lg:flex-1"
          : "lg:aspect-square"
    }`,
  };
}
