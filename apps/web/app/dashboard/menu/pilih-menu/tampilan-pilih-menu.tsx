"use client";

import { useRef, useState, type ReactNode, type RefObject } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { Cancel01Icon, RiceBowl01Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { IsianJumlah } from "../../components/bagian-formulir";
import { formatRupiah } from "../menu-utils";
import { JUMLAH_MAKS, type PilihanMenu, type UbinMenu } from "./pilihan-menu";

type UbahJumlah = (ubin: UbinMenu, jumlah: number) => void;

const gayaFokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const gayaKisi =
  "grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-4 md:grid-cols-[repeat(auto-fill,minmax(170px,1fr))] md:gap-x-4 md:gap-y-7";

export function TampilanPilihMenu({
  keadaan,
  keluar,
  cari,
  kategori,
  kategoriAktif,
  ubin,
  pilihan,
  dipilih,
  ringkasan,
  mode,
  teksJudul,
  labelKembali,
  labelTambah,
  catatan,
  kosong = {
    keterangan:
      "Aktifkan menu atau tandai sebagai Tidak terdaftar agar bisa dipilih untuk draf ini.",
    tautan: "Buka Menu dan Porsi",
    href: "/dashboard/menu",
  },
  judul,
  inputCari,
  onCari,
  onHapusCari,
  onKategori,
  onJumlah,
  onTampilkanSemua,
  onKembali,
  onTambah,
}: {
  keadaan: "memuat" | "kosong" | "tidak-ditemukan" | "isi";
  /** true selama gerak keluar 160 ms. */
  keluar: boolean;
  cari: string;
  kategori: string[];
  /** Kosong berarti Semua. */
  kategoriAktif: string;
  ubin: UbinMenu[];
  pilihan: PilihanMenu;
  dipilih: UbinMenu[];
  /** "2 menu, Rp 476.000", kosong bila belum ada yang dipilih. */
  ringkasan: string;
  mode: "jumlah" | "banyak" | "satu";
  teksJudul: string;
  labelKembali: string;
  labelTambah: string;
  catatan?: ReactNode;
  kosong?: { keterangan: string; tautan: string; href: string };
  judul: RefObject<HTMLHeadingElement | null>;
  inputCari: RefObject<HTMLInputElement | null>;
  onCari: (teks: string) => void;
  onHapusCari: () => void;
  onKategori: (kategori: string) => void;
  onJumlah: UbahJumlah;
  onTampilkanSemua: () => void;
  onKembali: () => void;
  onTambah: () => void;
}) {
  return (
    <div
      className={`flex min-h-[calc(100dvh-3.5rem)] flex-col px-5 pb-8 transition-[opacity,translate] ease-[cubic-bezier(0.2,0.8,0,1)] sm:px-4 md:min-h-[calc(100dvh-0.5rem)] motion-reduce:transition-none ${
        keluar ? "translate-y-4 opacity-0 duration-[160ms]"
          : "duration-[280ms] starting:translate-y-6 starting:opacity-0"
      }`}
      data-keluar={keluar || undefined}
    >
      <div className="sticky -top-4 z-10 -mx-1 min-w-0 bg-white px-1 pt-8 pb-3 sm:top-0 sm:pt-3">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-3">
          <button
            aria-label={labelKembali}
            className="group/back relative grid size-7 max-md:size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-white text-[#101010] shadow-[0_0_0_1px_rgba(0,0,0,0.07),0_2px_20px_rgba(0,0,0,0.03),0_5px_20px_rgba(0,0,0,0.03),0_8px_60px_rgba(0,0,0,0.03)] transition-[background-color,box-shadow] duration-0 ease-[cubic-bezier(0.2,0.8,0,1)] hover:bg-[#f7f7f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
            onClick={onKembali}
            type="button"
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
          </button>
          <h1
            className="text-sm leading-5 font-medium text-ink outline-none md:mr-auto"
            ref={judul}
            tabIndex={-1}
          >
            {teksJudul}
          </h1>
          <div className="relative order-last flex w-full items-center md:order-none md:w-[360px]">
            <HugeiconsIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
              icon={Search01Icon}
              size={16}
              strokeWidth={1.5}
            />
            <input
              aria-label="Cari menu"
              autoComplete="off"
              className={`h-10 md:h-9 w-full rounded-[10px] border border-[#d8d8d8] bg-white pr-10 pl-9 text-sm text-ink placeholder:text-[#6d746f] max-md:text-base ${gayaFokus}`}
              onChange={(event) => onCari(event.target.value)}
              placeholder="Cari menu"
              ref={inputCari}
              value={cari}
            />
            {cari ? (
              <button
                aria-label="Hapus pencarian menu"
                className={`absolute top-1/2 right-0 grid size-9 max-md:size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-[#4a4a4a] transition-colors duration-100 hover:bg-[#f2f2f2] motion-reduce:transition-none ${gayaFokus}`}
                onClick={onHapusCari}
                type="button"
              >
                <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={16} strokeWidth={1.5} />
              </button>
            ) : null}
          </div>
        </div>
        {kategori.length ? (
          <div
            aria-label="Kategori menu"
            className="-m-1 mt-2 flex min-w-0 gap-2 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
          >
            {["", ...kategori].map((nama) => (
              <button
                aria-pressed={kategoriAktif === nama}
                className={`h-8 max-md:h-10 shrink-0 cursor-pointer rounded-full bg-[#ebebeb] px-3.5 text-[13px] font-medium whitespace-nowrap text-[#101010] transition-colors duration-150 hover:bg-[#dedede] aria-pressed:bg-[#101010] aria-pressed:text-white aria-pressed:hover:bg-[#303030] motion-reduce:transition-none ${gayaFokus}`}
                key={nama}
                onClick={() => onKategori(nama)}
                type="button"
              >
                {nama || "Semua"}
              </button>
            ))}
          </div>
        ) : null}
      </div>
      {catatan}

      {keadaan === "memuat" ? (
        <>
          <p className="sr-only" role="status">
            Memuat menu
          </p>
          <div aria-hidden="true" className={`mt-1 ${gayaKisi}`}>
            {Array.from({ length: 6 }, (_, i) => (
              <div className="animate-pulse motion-reduce:animate-none" key={i}>
                <div className="aspect-[4/3] rounded-[20px] bg-[#f1f1f1]" />
                <div className="mt-3 h-3.5 w-3/4 rounded bg-[#f1f1f1]" />
                <div className="mt-2 h-3 w-1/2 rounded bg-[#f1f1f1]" />
              </div>
            ))}
          </div>
        </>
      ) : keadaan === "kosong" ? (
        <div className="mx-auto flex max-w-sm flex-col items-center py-16 text-center">
          <span
            aria-hidden="true"
            className="grid size-14 place-items-center rounded-full bg-[#f1f1f1] text-[#4a4a4a]"
          >
            <HugeiconsIcon icon={RiceBowl01Icon} size={24} strokeWidth={1.5} />
          </span>
          <p className="mt-4 text-base leading-6 font-semibold text-ink">
            Belum ada menu yang bisa dipilih
          </p>
          <p className="mt-1 text-[13px] leading-5 text-muted">
            {kosong.keterangan}
          </p>
          <Link
            className={`mt-4 inline-flex h-9 max-md:h-10 cursor-pointer items-center rounded-full bg-[#101010] px-4 text-[13px] font-medium text-white no-underline transition-colors duration-150 hover:bg-[#303030] motion-reduce:transition-none ${gayaFokus}`}
            href={kosong.href}
          >
            {kosong.tautan}
          </Link>
        </div>
      ) : keadaan === "tidak-ditemukan" ? (
        <div className="flex flex-col items-center py-16 text-center">
          <p className="text-base leading-6 font-semibold text-ink">Menu tidak ditemukan</p>
          <button
            className={`mt-4 inline-flex h-9 max-md:h-10 cursor-pointer items-center rounded-full bg-white px-4 text-[13px] font-medium text-ink shadow-[inset_0_0_0_1px_#dcdcdc] transition-colors duration-150 hover:bg-[#f5f5f5] motion-reduce:transition-none ${gayaFokus}`}
            onClick={onTampilkanSemua}
            type="button"
          >
            Tampilkan semua
          </button>
        </div>
      ) : (
        <ul className={`mt-1 mb-6 ${gayaKisi}`}>
          {ubin.map((satu) => (
            <Ubin
              jumlah={pilihan[satu.id] ?? 0}
              key={satu.id}
              mode={mode}
              onJumlah={onJumlah}
              ubin={satu}
            />
          ))}
        </ul>
      )}

      {ringkasan ? (
        <div className="sticky bottom-[calc(1rem+env(safe-area-inset-bottom,0px))] z-20 mx-auto mt-auto flex max-w-full w-max items-center gap-3 rounded-full bg-[#101010] py-1.5 pr-1.5 pl-4 text-white shadow-[0_12px_32px_rgba(0,0,0,0.3)] transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.2,0.8,0,1)] starting:translate-y-4 starting:opacity-0 max-md:gap-2.5 max-md:pl-3.5 motion-reduce:transition-none">
          <span className="flex shrink-0 items-center max-[359px]:hidden">
            {dipilih.slice(0, 4).map(({ id, menu }) => (
              <span
                className="relative -ml-2 size-7 md:size-8 shrink-0 overflow-hidden rounded-full ring-2 ring-[#101010] first:ml-0"
                key={id}
              >
                <Foto src={menu.imageDataUrl} ukuran={14} />
              </span>
            ))}
          </span>
          <span className="min-w-0 truncate text-sm leading-5 font-medium max-md:text-[13px]">{ringkasan}</span>
          <button
            className="h-10 md:h-8 shrink-0 cursor-pointer rounded-full bg-white px-4 max-md:px-3 text-[13px] font-medium whitespace-nowrap text-[#101010] transition-colors duration-150 hover:bg-[#f0f0f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
            onClick={onTambah}
            type="button"
          >
            {labelTambah}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Ubin({
  ubin,
  jumlah,
  mode,
  onJumlah,
}: {
  ubin: UbinMenu;
  mode: "jumlah" | "banyak" | "satu";
  jumlah: number;
  onJumlah: UbahJumlah;
}) {
  const { menu, varian, harga, diPesanan, batas, alasan, keterangan } = ubin;
  const nama = varian ? `${menu.name}, ${varian.label}` : menu.name;
  const tombolTambah = useRef<HTMLButtonElement>(null);
  const penuh = jumlah >= Math.min(batas, JUMLAH_MAKS);
  const fotoMati = Boolean(alasan) || (mode === "jumlah" && penuh);
  const berikutFoto = mode === "jumlah" ? jumlah + 1 : jumlah ? 0 : 1;

  /** Pengatur jumlah menciut menjadi tombol tambah, jadi fokusnya pindah ke sana. */
  function ubah(berikut: number) {
    flushSync(() => onJumlah(ubin, berikut));
    if (berikut === 0) tombolTambah.current?.focus();
  }

  return (
    <li className="min-w-0">
      <div className="relative">
        {/* Jalan pintas tetikus dan sentuh. Papan ketik dan pembaca layar memakai tombol tambah. */}
        <button
          aria-hidden="true"
          className={`relative block aspect-[4/3] w-full overflow-hidden rounded-[20px] after:absolute after:inset-0 after:rounded-[20px] after:shadow-[inset_0_0_0_2px_var(--color-accent)] after:transition-opacity after:duration-200 motion-reduce:after:transition-none ${
            jumlah > 0 ? "after:opacity-100" : "after:opacity-0"
          } ${fotoMati ? "cursor-not-allowed" : "cursor-pointer"}`}
          disabled={fotoMati}
          onClick={() => onJumlah(ubin, berikutFoto)}
          onMouseDown={(event) => event.preventDefault()}
          tabIndex={-1}
          type="button"
        >
          <Foto className={alasan ? "opacity-50 grayscale" : ""} src={menu.imageDataUrl} />
        </button>
        {alasan ? null : mode !== "jumlah" ? (
          <button
            aria-label={`Pilih ${nama}`}
            aria-pressed={jumlah > 0}
            className={`absolute right-1 bottom-1 grid size-7 cursor-pointer place-items-center rounded-full bg-white text-lg leading-none text-[#101010] shadow-[0_1px_6px_rgba(0,0,0,0.18)] transition-colors duration-150 hover:bg-[#f0f0f0] aria-pressed:bg-accent aria-pressed:text-white aria-pressed:hover:bg-accent-strong max-md:size-10 md:right-2 md:bottom-2 motion-reduce:transition-none ${gayaFokus}`}
            onClick={() => onJumlah(ubin, berikutFoto)}
            type="button"
          >
            {jumlah > 0 ? (
              <HugeiconsIcon aria-hidden="true" icon={Tick02Icon} size={16} strokeWidth={2} />
            ) : (
              "+"
            )}
          </button>
        ) : (
          <div className="absolute right-1 bottom-1 flex items-center rounded-full bg-white shadow-[0_1px_6px_rgba(0,0,0,0.18)] md:right-2 md:bottom-2">
            <span
              className={`flex overflow-hidden transition-[width] duration-200 ease-[cubic-bezier(0.2,0.8,0,1)] motion-reduce:transition-none ${
                jumlah > 0 ? "w-[4.75rem] max-md:w-[5.625rem]" : "w-0"
              }`}
              inert={jumlah === 0}
            >
              <button
                aria-label={`Kurangi ${nama}`}
                className={`grid size-7 max-md:size-10 shrink-0 cursor-pointer place-items-center rounded-full text-lg leading-none text-[#2b352e] transition-colors duration-100 hover:bg-[#f0f0f0] motion-reduce:transition-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent`}
                onClick={() => ubah(jumlah - 1)}
                type="button"
              >
                −
              </button>
              <IsianJumlah
                className="h-7 max-md:h-10 w-12 max-md:w-[3.125rem] shrink-0 bg-transparent px-0 text-center text-sm font-medium text-ink tabular-nums max-md:text-base focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
                jumlah={jumlah}
                nama={nama}
                onHapus={() => ubah(0)}
                onJumlah={(berikut) => onJumlah(ubin, berikut)}
              />
            </span>
            <button
              aria-label={`Tambah ${nama}`}
              className={`grid size-7 max-md:size-10 shrink-0 cursor-pointer place-items-center rounded-full text-lg leading-none text-[#101010] transition-colors duration-100 hover:bg-[#f0f0f0] disabled:cursor-not-allowed disabled:text-[#b5b5b5] disabled:hover:bg-transparent motion-reduce:transition-none ${gayaFokus}`}
              disabled={penuh}
              onClick={() => onJumlah(ubin, jumlah + 1)}
              ref={tombolTambah}
              type="button"
            >
              +
            </button>
          </div>
        )}
      </div>
      <div className="mt-2.5 min-w-0 px-0.5">
        <p className="line-clamp-2 text-sm leading-5 font-medium text-ink">{menu.name}</p>
        {varian ? (
          <p className="mt-0.5 line-clamp-2 text-[13px] leading-5 text-muted">
            {menu.optionName}: {varian.label}
          </p>
        ) : null}
        <p className="mt-0.5 text-xs leading-4 text-muted">
          {formatRupiah(harga)} · {menu.portionLabel}
        </p>
        {diPesanan ? (
          <p className="mt-0.5 text-xs leading-4 font-medium text-accent">{diPesanan} di pesanan</p>
        ) : null}
        {alasan ? (
          <p className="mt-0.5 text-xs leading-4 font-medium text-[#a33535]">{alasan}</p>
        ) : null}
        {keterangan ? (
          <p className="mt-0.5 text-xs leading-4 font-medium text-ink">{keterangan}</p>
        ) : null}
        {mode === "jumlah" && jumlah > 0 && jumlah === batas ? (
          <p className="mt-0.5 text-xs leading-4 font-medium text-ink">Stok tersisa {batas}</p>
        ) : null}
      </div>
    </li>
  );
}

function Foto({
  src,
  className = "",
  ukuran = 28,
}: {
  src?: string;
  className?: string;
  ukuran?: number;
}) {
  const [gagal, setGagal] = useState<string>();
  return src && src !== gagal ? (
    <Image
      alt=""
      className={`absolute inset-0 size-full object-cover ${className}`}
      height={300}
      onError={() => setGagal(src)}
      src={src}
      unoptimized
      width={400}
    />
  ) : (
    <span
      className={`absolute inset-0 grid place-items-center bg-[#f1f1f1] text-[#66736a] ${className}`}
    >
      <HugeiconsIcon aria-hidden="true" icon={RiceBowl01Icon} size={ukuran} strokeWidth={1.5} />
    </span>
  );
}
