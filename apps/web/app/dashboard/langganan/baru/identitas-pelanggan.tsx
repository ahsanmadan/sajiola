"use client";

import { Combobox } from "@animate-ui/react/primitives/base-ui/combobox";
import {
  Add01Icon,
  Call02Icon,
  CheckIcon,
  PencilEdit02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { gayaLabelNama, gayaMelayang, gayaNama, LingkaranInisial } from "../../components/bagian-formulir";
import type { CustomerRecord } from "../../pelanggan/customer-catalog";
import { cocokDicari, namaPelanggan, namaSama } from "./pelanggan-sama";

/** "081234567890" menjadi "0812 3456 7890". Nomor yang tidak diawali 0 dibiarkan. */
const rapikanHp = (teks: string) => {
  const angka = teks.replace(/\D/g, "");
  return /^0\d{8,}$/.test(teks.replace(/[\s-]/g, ""))
    ? [angka.slice(0, 4), angka.slice(4, 8), angka.slice(8)].filter(Boolean).join(" ")
    : teks.trim();
};

/** Nilai baris Tambah. Id pelanggan selalu UUID, jadi tidak mungkin bentrok. */
const TAMBAH = "tambah";

export function IdentitasPelanggan({
  nama,
  noHp,
  pelangganId,
  pelanggan,
  onNama,
  onHp,
  onPilih,
  galatNama,
  galatHp,
}: {
  nama: string;
  noHp: string;
  pelangganId: string;
  pelanggan: CustomerRecord[];
  onNama: (v: string) => void;
  onHp: (v: string) => void;
  onPilih: (id: string) => void;
  galatNama: ReactNode;
  galatHp: ReactNode;
}) {
  const [buka, setBuka] = useState(false);
  /** Terpisah dari nama, supaya isi daftar tidak berubah selagi menutup. */
  const [cari, setCari] = useState("");
  const isianNama = useRef<HTMLInputElement>(null);
  const dariId = (id: string) => pelanggan.find((c) => c.id === id);
  const terpilih = dariId(pelangganId);
  const senama = terpilih || !nama.trim() ? [] : pelanggan.filter((c) => namaSama(c, nama));
  const baris = pelanggan.filter((c) => cocokDicari(c, cari)).map((c) => c.id);
  if (cari.trim()) baris.push(TAMBAH);
  const terbuka = buka && baris.length > 0;

  function bukaDaftar() {
    setCari(terpilih ? "" : nama);
    setBuka(true);
  }

  function pakaiYangAda() {
    if (senama.length === 1) onPilih(senama[0]!.id);
    else bukaDaftar();
    isianNama.current?.focus();
  }

  return (
    <div className="grid gap-3">
      <div className="flex items-start gap-2 sm:gap-4">
        <LingkaranInisial nama={nama} />
        <div className="min-w-0 flex-1">
          <label className={gayaLabelNama} htmlFor="baru-nama">
            Pelanggan
          </label>
          <Combobox.Root
            filter={null}
            inputValue={nama}
            itemToStringLabel={(id) => {
              const c = dariId(id);
              return c ? namaPelanggan(c) : nama;
            }}
            items={baris}
            onInputValueChange={(value, { reason }) => {
              // Base UI juga mengosongkan isian saat daftar ditutup atau Escape ditekan.
              if (reason !== "input-change") return;
              setCari(value);
              onNama(value);
            }}
            onOpenChange={(open, { reason }) => {
              if (!open) setBuka(false);
              else if (reason === "input-change") setBuka(true);
              else bukaDaftar();
            }}
            onValueChange={(id) => {
              // Memilih orang yang sama tidak menimpa nomor atau alamat yang sudah diubah.
              if (typeof id === "string" && id !== TAMBAH && id !== pelangganId) onPilih(id);
            }}
            open={terbuka}
            value={terpilih ? terpilih.id : null}
          >
            <Combobox.Input
              autoCapitalize="words"
              className={`${gayaNama} max-sm:placeholder:text-base max-[22.5rem]:placeholder:text-sm`}
              id="baru-nama"
              maxLength={80}
              onKeyDown={(e) => {
                // Enter saat daftar terbuka hanya untuk daftar, tidak mengirim formulir.
                if (e.key === "Enter" && terbuka) e.preventDefault();
              }}
              placeholder="Cari atau tambah pelanggan"
              ref={isianNama}
            />
            <Combobox.Portal>
              <Combobox.Positioner align="start" className="isolate z-50" sideOffset={4}>
                <Combobox.Popup className={`w-[min(360px,calc(100vw-2rem))] overflow-hidden text-[13px] ${gayaMelayang}`}>
                  <Combobox.List className="group/options max-h-72 overflow-y-auto p-1">
                    {(id: string, index: number) => {
                      const c = dariId(id);
                      return (
                        <Combobox.Item
                          className="flex min-h-9 max-md:min-h-10 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-ink outline-none data-[highlighted]:bg-[#f2f2f2] [&:not([data-highlighted])>[data-slot=item-highlight]]:invisible active:bg-[#e6e6e6]"
                          index={index}
                          key={id}
                          value={id}
                        >
                          {c ? (
                            <span className="min-w-0 flex-1">
                              <span className="block truncate">{namaPelanggan(c)}</span>
                              {c.phone ? (
                                <span className="block truncate text-xs text-muted">{c.phone}</span>
                              ) : null}
                            </span>
                          ) : (
                            <>
                              <HugeiconsIcon aria-hidden="true" className="shrink-0" icon={Add01Icon} size={16} strokeWidth={1.5} />
                              <span className="min-w-0 truncate">{`Tambah "${cari.trim()}"`}</span>
                            </>
                          )}
                          {c && id === pelangganId ? (
                            <HugeiconsIcon aria-hidden="true" className="shrink-0" icon={CheckIcon} size={16} strokeWidth={1.5} />
                          ) : null}
                        </Combobox.Item>
                      );
                    }}
                  </Combobox.List>
                </Combobox.Popup>
              </Combobox.Positioner>
            </Combobox.Portal>
          </Combobox.Root>
          {galatNama}
          <div aria-live="polite" className="text-xs leading-4 text-muted not-empty:mt-1">
            {!nama.trim() ? null : terpilih ? (
              "Sudah ada di daftar Pelanggan."
            ) : senama.length > 0 ? (
              <>
                Nama ini sudah ada di daftar Pelanggan.{" "}
                <button
                  className="cursor-pointer rounded font-medium text-ink underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:min-h-10"
                  onClick={pakaiYangAda}
                  type="button"
                >
                  Pakai yang ada
                </button>
              </>
            ) : (
              "Pelanggan baru, ikut disimpan ke daftar Pelanggan."
            )}
          </div>
        </div>
      </div>

      <div className="flex sm:pl-[72px]">
        <NomorHp galat={Boolean(galatHp)} nilai={noHp} onUbah={onHp} />
      </div>
      {galatHp ? <div className="sm:pl-[72px]">{galatHp}</div> : null}
    </div>
  );
}

/** Tombolnya melebar menjadi isian, lalu mengecil lagi menjadi nomor yang bisa ditekan. */
function NomorHp({
  nilai,
  onUbah,
  galat,
}: {
  nilai: string;
  onUbah: (nilai: string) => void;
  galat: boolean;
}) {
  const diam = useReducedMotion();
  const [klik, setKlik] = useState(false);
  const semula = useRef(nilai);
  // Nomor yang salah langsung terbuka supaya bisa dibetulkan.
  const terbuka = klik || galat;

  function buka() {
    semula.current = nilai;
    setKlik(true);
  }
  function selesai(fokuskan: boolean, isi = rapikanHp(nilai)) {
    flushSync(() => {
      if (isi !== nilai) onUbah(isi);
      setKlik(false);
    });
    if (fokuskan) document.getElementById("baru-hp")?.focus();
  }

  return (
    <motion.div
      animate={{ width: terbuka ? 248 : "auto" }}
      className={`h-8 max-w-full overflow-hidden rounded-full transition-[background-color,box-shadow] duration-200 max-md:h-10 motion-reduce:transition-none ${
        galat
          ? "bg-white shadow-[inset_0_0_0_1px_#a33535]"
          : terbuka
            ? "bg-white shadow-[inset_0_0_0_1.5px_#17231b]"
            : nilai
              ? "bg-[#f0f2f0] hover:bg-[#e6e9e6]"
              : "bg-white shadow-[inset_0_0_0_1px_#cfd5cf] hover:bg-[#f4f5f4]"
      }`}
      initial={false}
      transition={{ duration: diam ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
    >
      {terbuka ? (
        <div className="flex h-full w-full items-center gap-2 pr-1 pl-3">
          <HugeiconsIcon aria-hidden="true" className="shrink-0 text-muted" icon={Call02Icon} size={15} strokeWidth={1.5} />
          <motion.input
            animate={{ opacity: 1, x: 0 }}
            aria-label="Nomor HP"
            autoComplete="off"
            autoFocus
            className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-[13px] text-ink tabular-nums outline-none placeholder:text-[#6b756d] max-md:text-base"
            id="baru-hp"
            initial={diam ? false : { opacity: 0, x: -8 }}
            inputMode="tel"
            onBlur={(e) => {
              if (!e.currentTarget.parentElement?.contains(e.relatedTarget)) selesai(false);
            }}
            onChange={(e) => {
              setKlik(true);
              onUbah(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                selesai(true);
              }
              if (e.key === "Escape") selesai(true, semula.current);
            }}
            placeholder="0812 3456 7890"
            transition={{ duration: 0.3 }}
            value={nilai}
          />
          <button
            aria-label="Pakai nomor ini"
            className="grid size-6 shrink-0 cursor-pointer place-items-center rounded-full bg-[#101010] text-white transition-[background-color,scale] hover:bg-[#303030] active:scale-90 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white max-md:size-8"
            onClick={() => selesai(true)}
            type="button"
          >
            <HugeiconsIcon aria-hidden="true" icon={CheckIcon} size={14} strokeWidth={2} />
          </button>
        </div>
      ) : (
        <button
          aria-label={nilai ? `Ubah nomor HP ${nilai}` : undefined}
          className="group flex h-full max-w-full cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-medium whitespace-nowrap text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
          id="baru-hp"
          onClick={buka}
          type="button"
        >
          <HugeiconsIcon aria-hidden="true" className="shrink-0" icon={nilai ? Call02Icon : Add01Icon} size={14} strokeWidth={1.6} />
          <span className="truncate tabular-nums">{nilai || "Nomor HP"}</span>
          {nilai ? (
            <HugeiconsIcon
              aria-hidden="true"
              className="shrink-0 text-muted opacity-60 transition-opacity group-hover:opacity-100"
              icon={PencilEdit02Icon}
              size={13}
              strokeWidth={1.6}
            />
          ) : null}
        </button>
      )}
    </motion.div>
  );
}
