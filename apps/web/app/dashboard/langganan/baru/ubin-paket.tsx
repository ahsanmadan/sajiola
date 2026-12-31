"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CheckIcon, RiceBowl01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { gayaJudulBagian } from "../../components/bagian-formulir";
import type { MenuRecord } from "../../menu/menu-catalog";
import { formatRupiah } from "../../menu/menu-utils";

const gayaChip =
  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-dashed border-[#d5d5d5] bg-white px-3 text-xs leading-none text-[#5c5c5c] transition-colors hover:border-[#b8b8b8] hover:bg-[#f4f4f4] active:bg-[#e9e9e9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:h-10 motion-reduce:transition-none";

export type PaketUbin = Pick<MenuRecord, "id" | "name" | "price" | "variants" | "imageDataUrl">;

const BATAS_AWAL = 8;

export function UbinPaket({
  paket,
  terpilih,
  onPilih,
  galat,
}: {
  paket: PaketUbin[];
  terpilih: string;
  onPilih: (id: string) => void;
  galat: ReactNode;
}) {
  const [semua, setSemua] = useState(false);
  const fieldset = useRef<HTMLFieldSetElement>(null);
  const pindahFokus = useRef(false);

  useEffect(() => {
    if (!pindahFokus.current) return;
    pindahFokus.current = false;
    fieldset.current
      ?.querySelectorAll<HTMLInputElement>("input[type='radio']")[BATAS_AWAL]
      ?.focus();
  }, [semua]);

  const tampil = semua ? paket : paket.filter((p, i) => i < BATAS_AWAL || p.id === terpilih);

  return (
    <fieldset className="m-0 min-w-0 border-0 p-0" aria-labelledby="baru-paket-judul" id="baru-paket" ref={fieldset} role="radiogroup">
      <legend className={`${gayaJudulBagian} p-0`} id="baru-paket-judul">Paket</legend>
      <div className="mt-3 grid gap-3">
        {paket.length === 0 ? (
          <div className="flex min-h-[60px] flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-[14px] border border-dashed border-line bg-white px-4 py-2">
            <Link
              className="inline-flex h-7 items-center justify-center gap-2 rounded-full bg-[#ebebeb] px-3 text-xs leading-4 font-medium text-[#1a1a1a] no-underline transition-colors hover:bg-[#e0e0e0] max-md:h-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-reduce:transition-none"
              href="/dashboard/menu/baru"
            >
              <span aria-hidden="true">+</span>
              Menu
            </Link>
            <p className="text-xs text-muted">Belum ada menu Aktif untuk langganan.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {tampil.map((p) => {
              const aktif = p.id === terpilih;
              const harga = p.variants.length
                ? Math.min(...p.variants.map((v) => v.price))
                : p.price;
              return (
                <label className="group/ubin grid cursor-pointer content-start gap-2 rounded-[14px] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent" key={p.id}>
                  <input
                    checked={aktif}
                    className="sr-only"
                    name="baru-paket"
                    onChange={() => onPilih(p.id)}
                    type="radio"
                    value={p.id}
                  />
                  <span
                    className={`relative block aspect-[4/3] overflow-hidden rounded-[14px] bg-[#f5f5f5] ${
                      aktif ? "ring-2 ring-[#101010]" : "group-hover/ubin:ring-1 group-hover/ubin:ring-[#b8b8b8]"
                    }`}
                  >
                    {p.imageDataUrl ? (
                      <Image
                        alt=""
                        className="object-cover"
                        fill
                        sizes="(min-width: 640px) 25vw, 50vw"
                        src={p.imageDataUrl}
                        unoptimized
                      />
                    ) : (
                      <span aria-hidden="true" className="grid h-full place-items-center text-muted">
                        <HugeiconsIcon color="currentColor" icon={RiceBowl01Icon} size={28} strokeWidth={1.5} />
                      </span>
                    )}
                    {aktif ? (
                      <span
                        aria-hidden="true"
                        className="absolute top-2 right-2 grid size-6 place-items-center rounded-full bg-[#101010] text-white"
                      >
                        <HugeiconsIcon color="currentColor" icon={CheckIcon} size={14} strokeWidth={2} />
                      </span>
                    ) : null}
                  </span>
                  <span className="min-w-0">
                    <span className="line-clamp-2 text-[13px] leading-[18px] font-medium text-ink">{p.name}</span>
                    <span className="block text-xs text-muted">
                      {`${p.variants.length ? "Mulai " : ""}${formatRupiah(harga)} per porsi`}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        )}
        {!semua && paket.length > BATAS_AWAL ? (
          <button
            className={`${gayaChip} justify-self-start`}
            onClick={() => {
              pindahFokus.current = true;
              setSemua(true);
            }}
            type="button"
          >
            Tampilkan semua ({paket.length})
          </button>
        ) : null}
        {galat}
      </div>
    </fieldset>
  );
}
