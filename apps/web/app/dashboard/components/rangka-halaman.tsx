import {
  Album02Icon,
  ChartLineData01Icon,
  Folder01Icon,
  Notification03Icon,
  Package01Icon,
  RepeatIcon,
  RiceBowl01Icon,
  ShoppingBag01Icon,
  TagsIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import type { ReactNode } from "react";
import { DashboardPageHeading } from "./dashboard-page-heading";
import {
  Rangka,
  RangkaBeranda,
  RangkaDaftar,
  RangkaFormulir,
  RangkaGaleri,
  RangkaLaporan,
  RangkaLayar,
  RangkaMenu,
  RangkaSetelan,
  RangkaTabel,
  Tulang,
} from "./rangka";

const label = "Membuka halaman";

const tabel = (
  <div className="mt-4">
    <Tulang className="h-10 w-full rounded-xl" />
    <table className="mt-2 w-full">
      <tbody>
        <RangkaTabel kolom={5} label={label} />
      </tbody>
    </table>
  </div>
);
const daftar = <RangkaDaftar label={label} />;

/** Yang judulnya tetap. Halaman lain memakai bentuk umumnya di bawah. */
const dikenal: Record<string, [string, IconSvgElement, ReactNode]> = {
  "/dashboard/pesanan": ["Pesanan", ShoppingBag01Icon, tabel],
  "/dashboard/pesanan/draf": ["Draf", ShoppingBag01Icon, tabel],
  "/dashboard/langganan": ["Langganan", RepeatIcon, daftar],
  "/dashboard/menu": ["Menu", RiceBowl01Icon, <RangkaMenu key="menu" label={label} />],
  "/dashboard/menu/kategori": ["Kategori", TagsIcon, tabel],
  "/dashboard/menu/koleksi": ["Koleksi", Folder01Icon, tabel],
  "/dashboard/menu/inventaris": ["Inventaris porsi", Package01Icon, daftar],
  "/dashboard/galeri": [
    "Galeri",
    Album02Icon,
    <div className="@container mt-6" key="galeri">
      <RangkaGaleri label={label} />
    </div>,
  ],
  "/dashboard/pelanggan": ["Pelanggan", UserGroupIcon, tabel],
  "/dashboard/laporan": ["Laporan", ChartLineData01Icon, <RangkaLaporan key="laporan" label={label} />],
  "/dashboard/notifikasi": ["Notifikasi", Notification03Icon, daftar],
};

/** Kerangka halaman yang baru ditekan, selama isinya belum datang. */
export function RangkaHalaman({ alamat }: { alamat: string }) {
  if (alamat === "/dashboard") {
    return (
      <div className="px-5 pt-12 pb-10 md:px-8 md:pt-[128px]">
        <Tulang className="mx-auto h-[30px] w-72 max-w-full" />
        <Tulang className="mx-auto mt-2 h-[30px] w-96 max-w-full" />
        <Tulang className="mx-auto mt-[21px] h-[112px] w-full max-w-[620px] rounded-[26px]" />
        <div className="mx-auto mt-[72px] w-full max-w-[932px]">
          <RangkaBeranda />
        </div>
      </div>
    );
  }

  const ada = dikenal[alamat];
  if (ada) {
    const [judul, ikon, isi] = ada;
    return (
      <div className="px-5 py-4 sm:px-6 sm:pb-5">
        <header className="flex min-h-7 items-center">
          <DashboardPageHeading
            icon={<HugeiconsIcon aria-hidden="true" color="currentColor" icon={ikon} size={20} strokeWidth={1.5} />}
            title={judul}
          />
        </header>
        {isi}
      </div>
    );
  }

  if (/^\/dashboard\/(menu|pelanggan|langganan|pesanan)\//.test(alamat)) {
    return (
      <RangkaFormulir
        foto={/^\/dashboard\/menu\/(?!(kategori|koleksi)\/)/.test(alamat)}
        label={label}
        samping={!alamat.startsWith("/dashboard/pelanggan/")}
      />
    );
  }

  const pengaturan = alamat.startsWith("/dashboard/pengaturan");
  return (
    <div className="mx-auto w-full max-w-[1112px] px-4 py-6 md:px-8 md:py-10">
      <div className="mb-6 flex h-8 items-center gap-2">
        <Tulang className="size-5" />
        <Tulang className="h-4 w-40" />
      </div>
      {pengaturan ? <RangkaSetelan label={label} /> : <RangkaLayar label={label} />}
    </div>
  );
}
