"use client";

import { Add01Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  angkaSaja,
  gayaTombolIkon,
  IsianRupiah,
} from "../../../components/bagian-formulir";

export type GalatItemKhusus = { nama?: string; harga?: string; jumlah?: string };

export function TampilanItemKhusus(props: {
  nama: string;
  harga: string;
  jumlah: string;
  kenaPajak: boolean;
  galat: GalatItemKhusus;
  onNama(v: string): void;
  onHarga(v: string): void;
  onJumlah(v: string): void;
  onUbahJumlah(delta: 1 | -1): void;
  onKenaPajak(v: boolean): void;
  onTambah(): void;
  onTutup(): void;
  onKeyDown(e: KeyboardEvent<HTMLDivElement>): void;
}) {
  const {
    nama,
    harga,
    jumlah,
    kenaPajak,
    galat,
    onNama,
    onHarga,
    onJumlah,
    onUbahJumlah,
    onKenaPajak,
    onTambah,
    onTutup,
    onKeyDown,
  } = props;

  return (
    <div
      aria-label="Item khusus baru"
      className="@container grid grid-rows-[1fr] transition-[grid-template-rows] duration-[240ms] ease-[cubic-bezier(0.2,0.8,0,1)] starting:grid-rows-[0fr] motion-reduce:transition-none"
      onKeyDown={onKeyDown}
      role="group"
    >
      <div className="min-h-0 overflow-hidden">
        <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-start gap-x-3 gap-y-2 bg-[#fafafa] px-3 py-2.5 @md:grid-cols-[minmax(0,1fr)_auto_auto_28px] @2xl:grid-cols-[48px_minmax(0,1fr)_132px_auto_auto_28px]">
          <span
            aria-hidden="true"
            className="hidden @2xl:grid size-12 shrink-0 place-items-center rounded-md border border-dashed border-[#c9c9c9] text-muted"
          >
            <HugeiconsIcon icon={Add01Icon} size={20} strokeWidth={1.5} aria-hidden="true" />
          </span>

          <div className="col-span-full min-w-0 @md:flex @md:flex-wrap @md:items-center @md:gap-x-5 @2xl:col-span-1 @2xl:mt-2 @2xl:block">
            <input
              aria-describedby={galat.nama ? "item-khusus-nama-galat" : undefined}
              aria-invalid={galat.nama ? true : undefined}
              aria-label="Nama item"
              autoComplete="off"
              className="-mx-2 block h-8 w-[calc(100%+16px)] rounded-md bg-transparent px-2 text-sm font-medium text-ink outline-none placeholder:text-[#606060] hover:bg-[#f2f2f2] focus:bg-white focus:shadow-[0_0_0_1px_#111,0_0_0_3px_rgba(17,17,17,0.1)] @md:w-auto @md:min-w-0 @md:flex-1 @2xl:w-[calc(100%+16px)] max-md:h-10 max-md:text-base"
              id="item-khusus-nama"
              maxLength={80}
              onChange={(e) => onNama(e.target.value)}
              placeholder="Nama item"
              type="text"
              value={nama}
            />
            {galat.nama ? (
              <p className="mt-1 text-xs leading-4 text-[#a33535] @md:basis-full" id="item-khusus-nama-galat" role="alert">
                {galat.nama}
              </p>
            ) : null}
            <label className="mt-1 inline-flex min-h-6 cursor-pointer items-center gap-1.5 text-xs leading-4 whitespace-nowrap text-[#606060] @md:mt-0 @md:shrink-0 @2xl:mt-1 max-md:min-h-10">
              <input
                checked={kenaPajak}
                className="size-3.5"
                onChange={(e) => onKenaPajak(e.target.checked)}
                type="checkbox"
              />
              Kena pajak
            </label>
          </div>

          <IsianRupiah
            aria-describedby={galat.harga ? "item-khusus-harga-galat" : undefined}
            aria-invalid={galat.harga ? true : undefined}
            aria-label="Harga satuan"
            className="w-full @2xl:mt-2 @2xl:w-[132px]"
            classNameIsian="max-[22.5rem]:px-2"
            id="item-khusus-harga"
            nilai={harga}
            onUbah={onHarga}
          />

          <div className="col-span-2 flex h-8 items-center gap-1 @md:col-span-1 max-md:h-10 @2xl:mt-2 max-[22.5rem]:gap-0">
            <button
              aria-label="Kurangi jumlah"
              className="grid size-7 cursor-pointer place-items-center rounded-full border border-line text-sm hover:bg-[#f4f4f4] disabled:cursor-not-allowed disabled:opacity-40 max-md:size-10 motion-reduce:transition-none"
              disabled={Number(jumlah) <= 1}
              onClick={() => onUbahJumlah(-1)}
              type="button"
            >
              −
            </button>
            <input
              aria-describedby={galat.jumlah ? "item-khusus-jumlah-galat" : undefined}
              aria-invalid={galat.jumlah ? true : undefined}
              aria-label="Jumlah"
              autoComplete="off"
              className="h-7 w-10 max-[22.5rem]:w-8 rounded-md bg-transparent text-center text-sm tabular-nums text-ink outline-none focus:bg-white focus:shadow-[0_0_0_1px_#111] max-md:h-10 max-md:text-base"
              id="item-khusus-jumlah"
              inputMode="numeric"
              maxLength={5}
              onChange={(e) => onJumlah(e.target.value)}
              type="text"
              value={jumlah}
            />
            <button
              aria-label="Tambah jumlah"
              className="grid size-7 cursor-pointer place-items-center rounded-full border border-line text-sm hover:bg-[#f4f4f4] max-md:size-10 motion-reduce:transition-none"
              onClick={() => onUbahJumlah(1)}
              type="button"
            >
              +
            </button>
          </div>

          <button
            className="col-span-2 h-8 w-full cursor-pointer @md:col-span-1 rounded-full bg-[#101010] px-3.5 text-[13px] font-medium whitespace-nowrap text-white transition-colors hover:bg-[#303030] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:h-10 @md:w-auto @2xl:mt-2 motion-reduce:transition-none"
            id="item-khusus-tambah"
            onClick={onTambah}
            type="button"
          >
            Tambah
          </button>

          <button
            aria-label="Tutup item khusus"
            className={`${gayaTombolIkon} @md:mt-0.5 @2xl:mt-2.5`}
            onClick={onTutup}
            type="button"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>

          {galat.harga ? (
            <p className="col-span-full text-xs leading-4 text-[#a33535] @2xl:col-[2/-1]" id="item-khusus-harga-galat" role="alert">
              {galat.harga}
            </p>
          ) : null}
          {galat.jumlah ? (
            <p className="col-span-full text-xs leading-4 text-[#a33535] @2xl:col-[2/-1]" id="item-khusus-jumlah-galat" role="alert">
              {galat.jumlah}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export type IsianItemKhusus = {
  nama: string;
  harga: number;
  jumlah: number;
  kenaPajak: boolean;
};

const isianKosong = { nama: "", harga: "", jumlah: "1", kenaPajak: true };

const fokusKe = (kunci: "nama" | "harga" | "jumlah") =>
  document.getElementById(`item-khusus-${kunci}`)?.focus();

export const fokusItemKhusus = () => fokusKe("nama");

/** Isian tetap terbuka setelah menambah, supaya beberapa item bisa ditulis berturut-turut. */
export function BarisItemKhusus({
  onTambah,
  onTutup,
}: {
  onTambah: (item: IsianItemKhusus) => void;
  onTutup: () => void;
}) {
  const [isian, setIsian] = useState(isianKosong);
  const [galat, setGalat] = useState<GalatItemKhusus>({});
  const [kabar, setKabar] = useState("");
  const terakhirTambah = useRef(0);
  const baruMenambah = () => Date.now() - terakhirTambah.current < 500;

  useEffect(fokusItemKhusus, []);

  // Item baru mendorong isian ke bawah, jadi klik kedua dari klik ganda bisa mengambil fokusnya.
  useEffect(() => {
    const tahan = (event: MouseEvent) => {
      if (event.detail > 1 && baruMenambah()) event.preventDefault();
    };
    document.addEventListener("mousedown", tahan, true);
    return () => document.removeEventListener("mousedown", tahan, true);
  }, []);

  function ubah(bagian: Partial<typeof isianKosong>) {
    setIsian((current) => ({ ...current, ...bagian }));
    setGalat({});
  }

  function tambah() {
    if (baruMenambah()) return;
    const nama = isian.nama.trim();
    const harga = Number(angkaSaja(isian.harga));
    const jumlah = Number(isian.jumlah);
    const baru: GalatItemKhusus = {
      ...(nama ? {} : { nama: "Masukkan nama item." }),
      ...(harga > 0 ? {} : { harga: "Masukkan harga lebih dari 0." }),
      ...(jumlah >= 1 ? {} : { jumlah: "Masukkan jumlah minimal 1." }),
    };
    setGalat(baru);
    const salah = (["nama", "harga", "jumlah"] as const).find((kunci) => baru[kunci]);
    if (salah) {
      fokusKe(salah);
      return;
    }
    terakhirTambah.current = Date.now();
    onTambah({ nama, harga, jumlah, kenaPajak: isian.kenaPajak });
    setKabar(`${nama}, ${jumlah} buah, ditambahkan.`);
    setIsian(isianKosong);
    fokusItemKhusus();
  }

  return (
    <div>
      <TampilanItemKhusus
        {...isian}
        galat={galat}
        onHarga={(harga) => ubah({ harga })}
        onJumlah={(teks) => ubah({ jumlah: angkaSaja(teks) })}
        onKenaPajak={(kenaPajak) => ubah({ kenaPajak })}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            onTutup();
          } else if (
            event.key === "Enter" &&
            !event.nativeEvent.isComposing &&
            event.target instanceof HTMLInputElement &&
            event.target.type !== "checkbox"
          ) {
            event.preventDefault();
            if (!event.repeat) tambah();
          }
        }}
        onNama={(nama) => ubah({ nama })}
        onTambah={tambah}
        onTutup={onTutup}
        onUbahJumlah={(delta) =>
          ubah({ jumlah: String(Math.min(99999, Math.max(1, Number(isian.jumlah) + delta))) })
        }
      />
      <p className="sr-only" role="status">
        {kabar}
      </p>
    </div>
  );
}
