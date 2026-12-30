"use client";

import { BowlFood, MapPin, Package, Storefront } from "@phosphor-icons/react";
import { Store01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  muatPengaturanUsaha,
  pengaturanAwal,
  type PengaturanUsaha,
} from "../../_usaha/pengaturan-usaha";
import { muatRingkasanToko, type RingkasanToko } from "../../_usaha/ringkasan-toko";
import { DashboardPageHeading } from "../components/dashboard-page-heading";
import { useMenuCatalog } from "../menu/menu-catalog";
import {
  Baris,
  Catatan,
  Kartu,
  Lencana,
  Pemisah,
} from "../pengaturan/components/potongan";

const LEBAR = 1280;
const TINGGI = 800;

const tombol =
  "inline-flex h-8 items-center rounded-full px-4 no-underline text-[13px] leading-5 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]";
const tautan =
  "rounded text-[13px] leading-5 font-semibold text-[#101010] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]";

function Pratinjau({ alamat }: { alamat: string }) {
  const wadah = useRef<HTMLDivElement>(null);
  const [skala, setSkala] = useState(0);

  useEffect(() => {
    const pengamat = new ResizeObserver(([isi]) =>
      setSkala(isi!.contentRect.width / LEBAR),
    );
    pengamat.observe(wadah.current!);
    return () => pengamat.disconnect();
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative aspect-[1280/800] w-full overflow-hidden bg-[#f7f7f7]"
      ref={wadah}
    >
      {skala > 0 ? (
        <iframe
          className="absolute top-0 left-0 origin-top-left border-0 bg-white"
          height={TINGGI}
          src={alamat}
          style={{ transform: `scale(${skala})` }}
          tabIndex={-1}
          title="Pratinjau toko"
          width={LEBAR}
        />
      ) : null}
    </div>
  );
}

export function TokoOnline() {
  const { menus, ready } = useMenuCatalog();
  // Simpanan browser baru dibaca setelah terpasang, supaya sama dengan server.
  const [data, setData] = useState<{
    usaha: PengaturanUsaha;
    toko: RingkasanToko;
  } | null>(null);

  useEffect(() => {
    setData({
      usaha: muatPengaturanUsaha() ?? pengaturanAwal,
      toko: muatRingkasanToko(),
    });
  }, []);

  const alamat = data ? `/usaha/${data.usaha.slug}` : null;
  const menuAktif = menus.filter((menu) => menu.status === "Aktif").length;
  const keteranganMenu = !ready
    ? "Memuat menu"
    : menus.length === 0
      ? "Belum ada menu, toko menampilkan menu contoh"
      : menuAktif === 0
        ? "Belum ada menu Aktif, daftar menu di toko kosong"
        : `${menuAktif} menu`;
  const terbit = data?.toko.diterbitkan;
  const menerima =
    data?.usaha.statusLangganan === "Aktif" || data?.usaha.statusAcara === "Aktif";

  return (
    <div className="masuk-halaman mx-auto w-full max-w-[784px] px-4 py-10 sm:px-8">
      <DashboardPageHeading
        icon={
          <HugeiconsIcon
            aria-hidden="true"
            color="currentColor"
            icon={Store01Icon}
            size={20}
            strokeWidth={1.5}
          />
        }
        title="Toko online"
      />

      {data && alamat ? (
        <>
          <Kartu className="mt-4">
            <Pratinjau alamat={alamat} />
            <Pemisah />
            <div className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1 basis-52">
                <p className="truncate text-[13px] leading-5 font-semibold text-[#101010]">
                  sajiola.id{alamat}
                </p>
                <p className="text-[13px] leading-5 text-[#4a4a4a]">
                  {terbit
                    ? `Diterbitkan ${new Date(terbit).toLocaleDateString("id-ID", { dateStyle: "long" })}`
                    : "Belum pernah diterbitkan"}
                </p>
              </div>
              {data.toko.adaDraf ? <Lencana>Ada draf belum diterbitkan</Lencana> : null}
              <a
                className={`${tombol} border border-[#d9d9d9] bg-white text-[#101010] hover:bg-[#f7f7f7]`}
                href={alamat}
                rel="noreferrer"
                target="_blank"
              >
                Lihat toko
              </a>
              <Link
                className={`${tombol} bg-[#1a1a1a] text-white hover:bg-[#2e2e2e]`}
                href="/dashboard/toko-online/atur"
              >
                Atur tampilan
              </Link>
            </div>
          </Kartu>

          <section aria-labelledby="isi-toko" className="mt-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2
                className="text-[15px] leading-5 font-semibold text-[#101010]"
                id="isi-toko"
              >
                Yang memengaruhi isi toko
              </h2>
              <Link className={tautan} href="/dashboard/pengaturan">
                Buka Pengaturan
              </Link>
            </div>
            <Kartu>
              <Baris
                ikon={BowlFood}
                judul="Menu aktif"
                keterangan={keteranganMenu}
                kanan={
                  <Link className={tautan} href="/dashboard/menu">
                    Buka Menu
                  </Link>
                }
              />
              <Pemisah />
              <Baris
                ikon={Storefront}
                judul="Katering Langganan"
                kanan={
                  <Lencana hijau={data.usaha.statusLangganan === "Aktif"}>
                    {data.usaha.statusLangganan}
                  </Lencana>
                }
              />
              <Pemisah />
              <Baris
                ikon={Package}
                judul="Katering Acara"
                kanan={
                  <Lencana hijau={data.usaha.statusAcara === "Aktif"}>
                    {data.usaha.statusAcara}
                  </Lencana>
                }
              />
              <Pemisah />
              <Baris
                ikon={MapPin}
                judul="Wilayah layanan"
                keterangan={data.usaha.wilayah || "Belum diatur"}
              />
            </Kartu>
            {menerima ? null : (
              <Catatan>
                Belum ada layanan yang Aktif. Toko tetap tampil, tetapi belum
                menerima pesanan.
              </Catatan>
            )}
          </section>
        </>
      ) : (
        <p className="mt-4 text-[13px] leading-5 text-[#4a4a4a]" role="status">
          Memuat toko
        </p>
      )}
    </div>
  );
}
