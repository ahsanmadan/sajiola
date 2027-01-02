"use client";

import { Popover } from "@base-ui/react/popover";
import { ArrowLeft01Icon, ArrowRight01Icon, Calendar03Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { pemformatWaktu } from "../../_usaha/format-waktu";
import { geserTanggal } from "../../_usaha/langganan";
import { gayaTombolIkon } from "./bagian-formulir";
import { geserBulan, jepitTanggal, kisiBulan } from "./waktu";

const tulis = (tanggal: string, opsi: Intl.DateTimeFormatOptions) =>
  pemformatWaktu(opsi).format(new Date(`${tanggal}T12:00`));

const hariIni = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

function Kalender({
  nilai,
  min,
  max,
  onPilih,
}: {
  nilai: string;
  min?: string;
  max?: string;
  onPilih: (tanggal: string) => void;
}) {
  const kini = hariIni();
  const [aktif, setAktif] = useState(() => jepitTanggal(nilai || kini, min, max));
  const pindah = useRef(true);
  const tombolAktif = useRef<HTMLButtonElement>(null);
  const kisi = kisiBulan(aktif);
  const bulan = aktif.slice(0, 7);

  useEffect(() => {
    if (pindah.current) tombolAktif.current?.focus();
    pindah.current = false;
  }, [aktif]);

  function ke(tanggal: string, fokus: boolean) {
    pindah.current = fokus;
    setAktif(jepitTanggal(tanggal, min, max));
  }

  function tekan(e: KeyboardEvent) {
    const hari = (new Date(`${aktif}T12:00`).getDay() + 6) % 7;
    const tujuan = {
      ArrowLeft: () => geserTanggal(aktif, -1),
      ArrowRight: () => geserTanggal(aktif, 1),
      ArrowUp: () => geserTanggal(aktif, -7),
      ArrowDown: () => geserTanggal(aktif, 7),
      Home: () => geserTanggal(aktif, -hari),
      End: () => geserTanggal(aktif, 6 - hari),
      PageUp: () => geserBulan(aktif, -1),
      PageDown: () => geserBulan(aktif, 1),
    }[e.key];
    if (!tujuan) return;
    e.preventDefault();
    ke(tujuan(), true);
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <button
          aria-label="Bulan sebelumnya"
          className={`${gayaTombolIkon} disabled:cursor-not-allowed disabled:opacity-40`}
          disabled={Boolean(min && bulan <= min.slice(0, 7))}
          onClick={() => ke(geserBulan(aktif, -1), false)}
          type="button"
        >
          <HugeiconsIcon aria-hidden="true" icon={ArrowLeft01Icon} size={16} strokeWidth={1.5} />
        </button>
        <p aria-live="polite" className="text-[13px] leading-5 font-semibold text-ink">
          {tulis(aktif, { month: "long", year: "numeric" })}
        </p>
        <button
          aria-label="Bulan berikutnya"
          className={`${gayaTombolIkon} disabled:cursor-not-allowed disabled:opacity-40`}
          disabled={Boolean(max && bulan >= max.slice(0, 7))}
          onClick={() => ke(geserBulan(aktif, 1), false)}
          type="button"
        >
          <HugeiconsIcon aria-hidden="true" icon={ArrowRight01Icon} size={16} strokeWidth={1.5} />
        </button>
      </div>
      <div aria-hidden="true" className="mt-2 grid grid-cols-7 text-center text-[11px] leading-6 text-muted">
        {kisi.slice(0, 7).map((t) => (
          <span key={t}>{tulis(t, { weekday: "short" })}</span>
        ))}
      </div>
      <div className="grid grid-cols-7" onKeyDown={tekan}>
        {kisi.map((t) => {
          const terpilih = t === nilai;
          return (
            <button
              aria-current={t === kini ? "date" : undefined}
              aria-label={tulis(t, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
              aria-pressed={terpilih}
              className={`relative grid size-9 cursor-pointer place-items-center rounded-full text-[13px] tabular-nums transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:text-[#b5b5b5] max-md:size-10 motion-reduce:transition-none ${
                terpilih
                  ? "bg-[#101010] font-semibold text-white focus-visible:outline-offset-2"
                  : `enabled:hover:bg-[#f2f2f2] ${t.startsWith(bulan) ? "text-ink" : "text-[#606060]"}`
              }`}
              disabled={t !== jepitTanggal(t, min, max)}
              key={t}
              onClick={() => onPilih(t)}
              ref={t === aktif ? tombolAktif : undefined}
              tabIndex={t === aktif ? 0 : -1}
              type="button"
            >
              {Number(t.slice(-2))}
              {t === kini ? (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-1 size-1 rounded-full ${terpilih ? "bg-white" : "bg-accent"}`}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Pengganti isian tanggal bawaan browser. Nilainya tetap "YYYY-MM-DD". */
export function PilihTanggal({
  id,
  nilai,
  onUbah,
  min,
  max,
  invalid = false,
  describedBy,
  className = "",
}: {
  id: string;
  nilai: string;
  onUbah: (nilai: string) => void;
  min?: string;
  max?: string;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
}) {
  const [buka, setBuka] = useState(false);
  return (
    <Popover.Root onOpenChange={setBuka} open={buka}>
      <Popover.Trigger
        aria-describedby={`${id}-nilai${describedBy ? ` ${describedBy}` : ""}`}
        className={`flex h-8 w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] border bg-white pr-2.5 pl-3 text-left text-[13px] leading-5 font-normal outline-none transition-colors focus-visible:border-[#111] focus-visible:ring-2 focus-visible:ring-[#111]/10 data-popup-open:border-[#111] max-md:h-10 max-md:text-base ${
          invalid ? "border-[#a33535]" : "border-[#d8d8d8] hover:border-[#b5b5b5]"
        } ${className}`}
        id={id}
        type="button"
      >
        <span className={`truncate ${nilai ? "text-ink" : "text-[#606060]"}`} id={`${id}-nilai`}>
          {nilai
            ? tulis(nilai, { weekday: "short", day: "numeric", month: "short", year: "numeric" })
            : "Pilih tanggal"}
        </span>
        <HugeiconsIcon
          aria-hidden="true"
          className="shrink-0 text-muted"
          icon={Calendar03Icon}
          size={16}
          strokeWidth={1.5}
        />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="start" className="z-[60]" collisionPadding={8} sideOffset={6}>
          <Popover.Popup
            aria-label="Pilih tanggal"
            className="origin-(--transform-origin) rounded-[20px] border border-line bg-white p-3 shadow-[0_8px_32px_rgba(0,0,0,0.12)] outline-none transition-[opacity,scale] duration-150 ease-out data-starting-style:scale-[0.98] data-starting-style:opacity-0 data-ending-style:scale-[0.98] data-ending-style:opacity-0 motion-reduce:transition-none"
            initialFocus={false}
          >
            <Kalender
              max={max}
              min={min}
              nilai={nilai}
              onPilih={(tanggal) => {
                onUbah(tanggal);
                setBuka(false);
              }}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
