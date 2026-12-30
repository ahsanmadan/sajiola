"use client";

import { createContext, useContext, type ReactNode } from "react";
import { judul } from "../../_pelanggan/gaya";
import type { Bagian, JenisBagian } from "../../_pelanggan/halaman";
import type { Layanan, MenuKatalog, Toko } from "../components/data-toko";

export interface Saringan {
  layanan: Layanan | null;
  kategori: string | null;
}

interface IsiEtalase {
  toko: Toko;
  saringan: Saringan;
  /** Mengganti saringan. `gulir` membawa pelanggan ke bagian Menu. */
  saring: (saringan: Partial<Saringan>, gulir?: boolean) => void;
  kata: string;
  onKata: (kata: string) => void;
  /** Menu yang cocok dengan saringan dan pencarian. */
  hasil: MenuKatalog[];
  /** Layanan yang punya menu. */
  tersedia: Layanan[];
  porsi: (menuId: string) => number;
  onBuka: (menu: MenuKatalog) => void;
  /** Menambah porsi minimal langsung. Kosong bila toko tidak menerima pesanan. */
  onTambah?: (menu: MenuKatalog, foto: HTMLElement) => void;
  /** Halaman tambahan yang boleh dibuka pelanggan, untuk kaki toko. */
  halamanLain: { judul: string; alamat: string }[];
  /** Id bagian yang tertimpa kepala tembus, jadi harus naik ke baliknya. */
  tertimpa: string | null;
  /** Benar di dalam bingkai editor pemilik. */
  diEditor: boolean;
}

export const KonteksEtalase = createContext<IsiEtalase | null>(null);

export function useEtalase() {
  const isi = useContext(KonteksEtalase);
  if (!isi) throw new Error("Bagian toko dipakai di luar Etalase");
  return isi;
}

export type PropsBagian = { bagian: Bagian<JenisBagian> };

/** Pengganti bagian yang belum punya isi. Pelanggan tidak pernah melihatnya. */
export function PetunjukEditor({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  const { diEditor } = useEtalase();
  return diEditor ? (
    <div
      className="m-4 rounded-2xl border-2 border-dashed border-(--t-garis) bg-white px-6 py-10 text-center text-(--t-tinta)"
      data-atur={id}
    >
      <p className={`${judul} text-[1.5rem] leading-tight`}>
        Bagian ini belum tampil
      </p>
      <p className="mx-auto mt-2 max-w-[52ch]">{children}</p>
    </div>
  ) : null;
}
