"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { muatAkses, type AksesToko } from "@/app/_pelanggan/akses-toko";
import type { Halaman } from "@/app/_pelanggan/halaman";
import { muatSimpanan } from "@/app/_pelanggan/simpanan-halaman";
import { cariToko } from "@/app/toko/components/data-toko";
import {
  ID_USAHA,
  muatPengaturanUsaha,
  pengaturanAwal,
  type PengaturanUsaha,
} from "../../_usaha/pengaturan-usaha";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { TokoOnlineIcon } from "../components/toko-online-icon";
import { useMenuCatalog } from "../menu/menu-catalog";
import { Akses } from "./akses";
import { alamatEditor, pilAbu, pilTerang } from "./gaya";
import { KartuToko } from "./kartu-toko";
import { PilihTema } from "./pilih-tema";

const halamanContoh = cariToko(ID_USAHA)!.halaman;

export function TokoOnline() {
  const { menus, ready } = useMenuCatalog();
  // Simpanan browser baru dibaca setelah terpasang, supaya sama dengan server.
  const [data, setData] = useState<{
    usaha: PengaturanUsaha;
    akses: AksesToko;
    halaman: Halaman;
    adaDraf: boolean;
    diterbitkan: string | null;
  } | null>(null);

  useEffect(() => {
    const { draf, terbit, diterbitkan } = muatSimpanan(ID_USAHA, halamanContoh);
    setData({
      usaha: muatPengaturanUsaha() ?? pengaturanAwal,
      akses: muatAkses(ID_USAHA),
      halaman: draf ?? terbit ?? halamanContoh,
      adaDraf: draf !== null,
      diterbitkan,
    });
  }, []);

  const menuAktif = menus.filter((menu) => menu.status === "Aktif").length;
  const menerima =
    data?.usaha.statusLangganan === "Aktif" || data?.usaha.statusAcara === "Aktif";
  const alamat = data ? `/usaha/${data.usaha.slug}` : "";
  const langkah = data?.adaDraf
    ? { teks: "Terbitkan draf Anda", href: alamatEditor }
    : ready && menuAktif === 0
      ? { teks: "Isi menu toko Anda", href: "/dashboard/menu" }
      : !menerima
        ? { teks: "Aktifkan layanan toko", href: "/dashboard/pengaturan" }
        : null;

  return (
    <>
      <header className="sticky top-0 z-20 flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-[#ebebeb] bg-white px-4 py-2 md:rounded-t-2xl">
        <DashboardPageHeading
          icon={<TokoOnlineIcon aria-hidden="true" size={20} />}
          title="Toko online"
        />
        {data ? (
          <div className="flex flex-wrap items-center gap-2">
            <Akses
              akses={data.akses}
              alamat={alamat}
              onUbah={(akses) => setData({ ...data, akses })}
            />
            <a
              className={pilTerang}
              href={alamat}
              rel="noreferrer"
              target="_blank"
            >
              Lihat toko
            </a>
          </div>
        ) : null}
      </header>

      <div className="masuk-halaman mx-auto w-full max-w-[997px] px-4 py-6 md:py-8">
        {/* Ponsel tidak punya menu samping. */}
        <nav aria-label="Bagian toko online" className="mb-4 flex gap-2 md:hidden">
          <Link className={pilAbu} href="/dashboard/toko-online/halaman">
            Halaman
          </Link>
          <Link className={pilAbu} href="/dashboard/toko-online/preferensi">
            Preferensi
          </Link>
        </nav>
        {data ? (
          <>
            <KartuToko
              alamat={alamat}
              keterangan={
                data.diterbitkan
                  ? `Diterbitkan ${new Date(data.diterbitkan).toLocaleDateString("id-ID", { dateStyle: "long" })}`
                  : "Belum pernah diterbitkan"
              }
              langkah={langkah}
            />
            <PilihTema alamat={alamat} halaman={data.halaman} />
          </>
        ) : (
          <p className="text-[13px] leading-5 text-[#4a4a4a]" role="status">
            Memuat toko
          </p>
        )}
      </div>
    </>
  );
}
