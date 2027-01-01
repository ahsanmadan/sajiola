"use client";

import { Menu } from "@animate-ui/react/primitives/base-ui/menu";
import {
  ArrowSquareOut,
  CaretRight,
  Copy,
  DotsThree,
  LinkSimple,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { RangkaToko } from "@/app/_pelanggan/rangka";
import { LIHAT_SAJA } from "@/app/_pelanggan/simpanan-halaman";
import { alamatPublik } from "../../_usaha/pengaturan-usaha";
import { Tulang } from "../components/rangka";
import { alamatEditor, gerak } from "./gaya";
import { Pratinjau } from "./pratinjau";

const fokusSekitar =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";
const bentukKartu =
  "relative isolate aspect-[4/5] w-full overflow-hidden @lg:aspect-[4/3] @3xl:aspect-[965/549] rounded-[20px]";
const bentukBilah =
  "absolute inset-x-0 bottom-0 isolate flex flex-wrap items-center gap-x-4 gap-y-3 p-4 pt-20 @lg:p-6 @lg:pt-24 @3xl:grid @3xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]";
const kabutPutih =
  "absolute inset-0 -z-10 bg-linear-to-t from-white via-white via-65% to-transparent";
const isiMenu =
  "flex min-h-8 cursor-pointer items-center gap-2 rounded-lg px-2 text-[13px] leading-5 text-[#101010] no-underline outline-none data-highlighted:bg-[#f2f2f2] max-md:min-h-11";

/** Kartu toko selama data usaha dibaca dari browser. */
export function RangkaKartuToko() {
  return (
    <div className="@container">
      <div
        className={`${bentukKartu} shadow-[0_0_0_1px_rgba(0,0,0,0.08)]`}
      >
        {/* Diperkecil seperti pratinjau yang akan menggantikannya. */}
        <div className="h-full [--layar:487px] [zoom:0.918] @lg:[--layar:728px] @lg:[zoom:0.754]">
          <RangkaToko />
        </div>
        <div className={bentukBilah}>
          <span aria-hidden="true" className={kabutPutih} />
          <div className="basis-full">
            <Tulang className="h-5 w-56 max-w-full" />
            <Tulang className="mt-2 h-3.5 w-36" />
          </div>
          <Tulang className="h-11 w-44 rounded-full @max-lg:w-full" />
          <Tulang className="h-8 w-28 rounded-full max-md:h-11 @max-lg:w-full @lg:ml-auto @3xl:justify-self-end" />
        </div>
      </div>
    </div>
  );
}

export function KartuToko({
  alamat,
  keterangan,
  langkah,
}: {
  alamat: string;
  keterangan: string;
  /** Satu hal yang paling perlu dikerjakan pemilik, bila ada. */
  langkah: { teks: string; href: string } | null;
}) {
  const [siap, setSiap] = useState(false);

  async function salin() {
    try {
      await navigator.clipboard.writeText(window.location.origin + alamat);
      toast.success("Alamat toko disalin");
    } catch {
      toast.error("Alamat belum tersalin. Izin papan klip ditolak browser.");
    }
  }

  return (
    <section aria-label="Toko Anda" className="@container">
      <div
        className={`group/toko ${bentukKartu} shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.1)] transition-shadow hover:shadow-[0_0_0_1px_rgba(0,0,0,0.1),0_10px_28px_rgba(0,0,0,0.18)] ${gerak}`}
    >
        <Pratinjau
          alamat={alamat}
          className={`origin-center transition-transform group-hover/toko:scale-[1.012] ${gerak} motion-reduce:transform-none`}
          onSiap={() => setSiap(true)}
          tanda={LIHAT_SAJA}
        />
        {/* Bidang klik saja. Tautan yang terbaca ada pada tombol Atur tampilan. */}
        <Link
          aria-hidden="true"
          className="absolute inset-0"
          href={alamatEditor}
          tabIndex={-1}
        />
        <div
          className={`pointer-events-none ${bentukBilah} transition-colors ${gerak} ${siap ? "text-white" : "text-[#101010]"}`}
        >
          {/* Terang selama rangka, gelap setelah toko tampil di baliknya. */}
          <span
            aria-hidden="true"
            className={`${kabutPutih} transition-opacity ${gerak} ${siap ? "opacity-0" : ""}`}
          />
          {/* Setinggi isinya, jadi tulisan toko tidak pernah menembus alamat. */}
          <span
            aria-hidden="true"
            className={`absolute inset-0 -z-10 mask-[linear-gradient(to_top,black_60%,transparent)] backdrop-blur-xl ${siap ? "" : "hidden"}`}
          />
          <span
            aria-hidden="true"
            className={`absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/70 via-60% to-transparent transition-opacity ${gerak} ${siap ? "" : "opacity-0"}`}
          />
          <div className="min-w-0 basis-full">
            <h2 className="text-[18px] leading-6 font-semibold tracking-[-0.01em] wrap-anywhere @3xl:text-[20px] @3xl:leading-7">
              {alamatPublik(alamat)}
            </h2>
            <p className="text-[13px] leading-5 opacity-90">{keterangan}</p>
          </div>
          {langkah ? (
            <Link
              className={`pointer-events-auto inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[13px] leading-5 font-semibold text-inherit no-underline transition-colors @max-lg:w-full @max-lg:justify-center ${siap ? "bg-white/20 hover:bg-white/30" : "bg-[#ebebeb] hover:bg-[#dcdcdc]"} ${gerak} ${fokusSekitar}`}
              href={langkah.href}
            >
              {langkah.teks}
              <CaretRight aria-hidden="true" size={14} weight="bold" />
            </Link>
          ) : (
            <span className="@max-3xl:hidden" />
          )}
          <div className="pointer-events-auto flex items-center gap-1.5 @max-lg:w-full @lg:ml-auto @3xl:justify-self-end">
            <Link
              className={`inline-flex h-8 items-center justify-center rounded-full whitespace-nowrap px-3.5 text-[13px] leading-5 font-semibold no-underline transition-colors max-md:h-11 @max-lg:flex-1 ${siap ? "bg-white text-[#101010] hover:bg-[#e6e6e6] focus-visible:outline-white" : "bg-[#101010] text-white hover:bg-[#303030] focus-visible:outline-[#101010]"} focus-visible:outline-2 focus-visible:outline-offset-2 ${gerak}`}
              href={alamatEditor}
            >
              Atur tampilan
            </Link>
            <Menu.Root>
              <Menu.Trigger
                aria-label="Pilihan lain untuk toko"
                className={`grid size-8 cursor-pointer place-items-center rounded-full text-inherit transition-colors max-md:size-11 ${siap ? "hover:bg-white/20 data-popup-open:bg-white/30" : "hover:bg-[#ebebeb] data-popup-open:bg-[#dcdcdc]"} ${gerak} ${fokusSekitar}`}
              >
                <DotsThree aria-hidden="true" size={20} weight="bold" />
              </Menu.Trigger>
              <Menu.Portal>
                <Menu.Positioner align="end" className="z-50" sideOffset={6}>
                  <Menu.Popup className="min-w-48 rounded-2xl border border-line bg-white p-1 shadow-[0_8px_32px_rgba(0,0,0,0.12)] outline-none">
                    <Menu.LinkItem
                      className={isiMenu}
                      href={alamat}
                      rel="noreferrer"
                      target="_blank"
                    >
                      <ArrowSquareOut aria-hidden="true" size={16} />
                      Lihat toko
                    </Menu.LinkItem>
                    <Menu.Item className={isiMenu} onClick={salin}>
                      <Copy aria-hidden="true" size={16} />
                      Salin alamat
                    </Menu.Item>
                    <Menu.LinkItem
                      className={isiMenu}
                      render={<Link href="/dashboard/pengaturan/domain" />}
                    >
                      <LinkSimple aria-hidden="true" size={16} />
                      Ubah alamat toko
                    </Menu.LinkItem>
                  </Menu.Popup>
                </Menu.Positioner>
              </Menu.Portal>
            </Menu.Root>
          </div>
        </div>
      </div>
    </section>
  );
}
