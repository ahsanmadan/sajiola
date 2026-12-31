"use client";

import { PanelSamping } from "@/app/dashboard/components/panel-samping";
import {
  bisaTambah,
  definisiBagian,
  jenisUntuk,
  type Halaman,
  type JenisBagian,
} from "@/app/_pelanggan/halaman";
import { variabelWarna } from "@/app/_pelanggan/warna";
import { fokus } from "./potongan";
import { Sketsa } from "./sketsa";

export function TambahBagian({
  halaman,
  buka,
  onTutup,
  onPilih,
}: {
  halaman: Halaman;
  buka: boolean;
  onTutup: () => void;
  onPilih: (jenis: JenisBagian) => void;
}) {
  return (
    <PanelSamping buka={buka} judul="Tambah bagian" lebar onTutup={onTutup}>
      <ul
        className="m-0 grid list-none grid-cols-1 gap-3 p-0 min-[480px]:grid-cols-2 md:grid-cols-3"
        style={variabelWarna(halaman.tema.warna)}
      >
        {jenisUntuk(halaman).map((j) => {
          const def = definisiBagian[j];
          const bisa = bisaTambah(halaman, j);
          return (
            <li className="grid" key={j}>
              <button
                className={`flex cursor-pointer flex-col rounded-xl p-1.5 text-left text-[#101010] enabled:hover:bg-[#f2f2f2] disabled:cursor-not-allowed disabled:text-[#6b6b6b] ${fokus}`}
                disabled={!bisa}
                onClick={() => onPilih(j)}
                type="button"
              >
                <span
                  aria-hidden="true"
                  className={`block h-24 w-full overflow-hidden rounded-lg border border-[#d9d9d9] ${bisa ? "" : "opacity-40"}`}
                >
                  <Sketsa jenis={j} />
                </span>
                <span className="mt-2 px-1 text-[13px] leading-5 font-semibold">
                  {def.label}
                </span>
                <span className="px-1 pb-1 text-[12px] leading-4 text-[#5c5c5c]">
                  {bisa ? def.isi : "Sudah dipakai di halaman ini."}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </PanelSamping>
  );
}
