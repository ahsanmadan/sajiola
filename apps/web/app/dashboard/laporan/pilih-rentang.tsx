"use client";

import { Popover } from "@base-ui/react/popover";
import { ArrowDown01Icon, Calendar03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import {
  periksaRentang,
  pilihanRentang,
  type IdRentang,
  type Rentang,
} from "../../_usaha/analitik";
import { tanggalIso } from "../../_usaha/langganan";
import { gayaMelayang, gayaTombolUtama } from "../components/bagian-formulir";
import { PilihTanggal } from "../components/pilih-tanggal";
import { tulisRentang } from "./format";

export function PilihRentang({
  id,
  rentang,
  kini,
  onPilih,
}: {
  /** `null` bila tanggalnya dipilih sendiri. */
  id: IdRentang | null;
  rentang: Rentang;
  kini: Date;
  onPilih: (pilihan: IdRentang | Rentang) => void;
}) {
  const [buka, setBuka] = useState(false);
  const [sendiri, setSendiri] = useState(rentang);
  const [galat, setGalat] = useState<string | null>(null);
  const hariIni = tanggalIso(kini);

  function pilih(pilihan: IdRentang | Rentang) {
    onPilih(pilihan);
    setBuka(false);
  }

  return (
    <Popover.Root
      onOpenChange={(terbuka) => {
        setBuka(terbuka);
        if (terbuka) {
          setSendiri(rentang);
          setGalat(null);
        }
      }}
      open={buka}
    >
      <Popover.Trigger
        className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-2.5 text-xs leading-4 font-medium text-ink transition-colors hover:bg-[#f5f7f5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent data-popup-open:bg-[#f5f7f5] max-md:h-10 max-md:px-4 motion-reduce:transition-none"
        type="button"
      >
        <HugeiconsIcon aria-hidden="true" icon={Calendar03Icon} size={14} strokeWidth={1.5} />
        <span className="sr-only">Periode: </span>
        {pilihanRentang.find((p) => p.id === id)?.label ?? tulisRentang(rentang)}
        <HugeiconsIcon aria-hidden="true" className="text-muted" icon={ArrowDown01Icon} size={14} strokeWidth={1.5} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="end" className="z-50" collisionPadding={12} sideOffset={6}>
          <Popover.Popup
            aria-label="Pilih periode"
            className={`${gayaMelayang} w-[300px] origin-(--transform-origin) p-1.5 transition-[scale,opacity] duration-150 starting:scale-95 starting:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0 motion-reduce:transition-none`}
          >
            <ul>
              {pilihanRentang.map((p) => (
                <li key={p.id}>
                  <button
                    aria-pressed={p.id === id}
                    className={`flex h-8 w-full cursor-pointer items-center justify-between rounded-[10px] px-2.5 text-left text-[13px] hover:bg-[#f2f2f2] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent max-md:h-11 ${p.id === id ? "font-medium" : ""}`}
                    onClick={() => pilih(p.id)}
                    type="button"
                  >
                    {p.label}
                    {p.id === id ? (
                      <HugeiconsIcon aria-hidden="true" icon={Tick02Icon} size={16} strokeWidth={1.8} />
                    ) : null}
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-1.5 border-t border-line px-2.5 pt-3 pb-1.5">
              <p className="text-[13px] font-medium">Tanggal sendiri</p>
              <div className="mt-2 grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-2 text-[13px]">
                <label htmlFor="laporan-dari">Dari</label>
                <PilihTanggal
                  id="laporan-dari"
                  max={hariIni}
                  nilai={sendiri.dari}
                  onUbah={(dari) => setSendiri({ ...sendiri, dari })}
                />
                <label htmlFor="laporan-sampai">Sampai</label>
                <PilihTanggal
                  id="laporan-sampai"
                  max={hariIni}
                  nilai={sendiri.sampai}
                  onUbah={(sampai) => setSendiri({ ...sendiri, sampai })}
                />
              </div>
              {galat ? (
                <p className="mt-2 text-[13px] leading-5 text-[#a33535]" role="alert">
                  {galat}
                </p>
              ) : null}
              <button
                className={`${gayaTombolUtama} mt-3 w-full`}
                onClick={() => {
                  const salah = periksaRentang(sendiri, kini);
                  setGalat(salah);
                  if (!salah) pilih(sendiri);
                }}
                type="button"
              >
                Tampilkan
              </button>
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
