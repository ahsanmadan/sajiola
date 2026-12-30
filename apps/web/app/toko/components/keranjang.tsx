"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import {
  fokus,
  judul,
  tepi,
  tombolGelap,
  tombolTeks,
} from "../../_pelanggan/gaya";
import { Lembar } from "../../_pelanggan/lembar";
import {
  formatRupiah,
  type ItemKeranjang,
  type MenuKatalog,
} from "./data-toko";
import { PengaturPorsi } from "./pengatur-porsi";
import { Hidangan } from "./petak-menu";

type ItemLengkap = ItemKeranjang & { menu: MenuKatalog };

export const denganMenu = (
  keranjang: ItemKeranjang[],
  katalog: MenuKatalog[],
): ItemLengkap[] =>
  keranjang.flatMap((item) => {
    const menu = katalog.find((m) => m.id === item.menuId);
    return menu ? [{ ...item, menu }] : [];
  });

export const hitungTotal = (isi: ItemLengkap[]) =>
  isi.reduce((n, i) => n + i.menu.hargaPerPorsi * i.jumlahPorsi, 0);

/** Nampan di bawah layar: hidangan yang dipilih tampak berdiri di atasnya. */
export function Nampan({
  katalog,
  keranjang,
  onBuka,
}: {
  katalog: MenuKatalog[];
  keranjang: ItemKeranjang[];
  onBuka: () => void;
}) {
  const isi = denganMenu(keranjang, katalog);
  const total = hitungTotal(isi);

  return (
    <AnimatePresence>
      {isi.length > 0 ? (
        <motion.div
          animate={{ y: 0 }}
          className="fixed inset-x-0 bottom-0 z-40 bg-white shadow-[0_-6px_28px_color-mix(in_srgb,var(--t-tinta)_22%,transparent)]"
          exit={{ y: "160%" }}
          initial={{ y: "160%" }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
        >
          <button
            aria-label={`Lihat keranjang, ${isi.length} paket, ${formatRupiah(total)}`}
            className={`flex h-20 w-full cursor-pointer items-center gap-3 sm:gap-4 pb-[env(safe-area-inset-bottom)] text-left text-(--t-tinta) focus-visible:-outline-offset-4 ${tepi} ${fokus}`}
            onClick={onBuka}
            type="button"
          >
            <span className="flex shrink-0 -space-x-7 self-end sm:-space-x-5">
              <AnimatePresence initial={false}>
                {isi.map((i, n) => (
                  <motion.span
                    animate={{ y: 0, scale: 1 }}
                    className={`block w-17 pb-1 sm:w-26 ${n > 1 ? "max-sm:hidden" : n > 0 ? "max-[359px]:hidden" : ""}`}
                    exit={{ y: -30, scale: 0 }}
                    initial={{ y: -140, scale: 0.7 }}
                    key={i.menuId}
                    transition={{ type: "spring", stiffness: 320, damping: 17 }}
                  >
                    <Hidangan hias menu={i.menu} sizes="104px" />
                  </motion.span>
                ))}
              </AnimatePresence>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[0.9375rem] leading-tight">
                {isi.length} paket
              </span>
              <span
                className={`${judul} block text-[1.0625rem] leading-tight whitespace-nowrap sm:text-[1.5rem]`}
              >
                {formatRupiah(total)}
              </span>
            </span>
            <span className={`${tombolGelap} max-sm:px-5`}>
              <span className="max-sm:hidden">Lihat keranjang</span>
              <span className="sm:hidden">Lihat</span>
            </span>
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/** Isi keranjang yang bisa diubah. Paket yang dihapus bisa dikembalikan. */
export function DaftarKeranjang({
  katalog,
  keranjang,
  onUbah,
}: {
  katalog: MenuKatalog[];
  keranjang: ItemKeranjang[];
  onUbah: (keranjang: ItemKeranjang[]) => void;
}) {
  const [sebelum, setSebelum] = useState<ItemKeranjang[] | null>(null);
  const isi = denganMenu(keranjang, katalog);

  function hapus(baru: ItemKeranjang[]) {
    setSebelum(keranjang);
    onUbah(baru);
  }

  return (
    <>
      <div aria-live="polite">
        {sebelum ? (
          <p className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-(--t-acara-muda) py-1 pr-3 pl-4">
            Paket dihapus.
            <button
              className={tombolTeks}
              onClick={() => {
                onUbah(sebelum);
                setSebelum(null);
              }}
              type="button"
            >
              Urungkan
            </button>
          </p>
        ) : null}
      </div>
      {isi.length > 0 ? (
        <ul className="mt-3">
          {isi.map((i) => (
            <li
              className="flex gap-4 border-b-2 border-(--t-langganan-muda) py-5"
              key={i.menuId}
            >
              <div className="w-20 shrink-0">
                <Hidangan hias menu={i.menu} sizes="80px" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="leading-snug font-semibold">
                    {i.menu.nama}
                  </h3>
                  <span className="font-semibold whitespace-nowrap">
                    {formatRupiah(i.menu.hargaPerPorsi * i.jumlahPorsi)}
                  </span>
                </div>
                {i.catatan ? (
                  <p className="mt-1 text-[0.9375rem] break-words">
                    Catatan: {i.catatan}
                  </p>
                ) : null}
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <PengaturPorsi
                    minimal={i.menu.minimalPorsi}
                    nama={i.menu.nama}
                    nilai={i.jumlahPorsi}
                    onUbah={(jumlahPorsi) =>
                      onUbah(
                        keranjang.map((k) =>
                          k.menuId === i.menuId ? { ...k, jumlahPorsi } : k,
                        ),
                      )
                    }
                  />
                  <button
                    aria-label={`Hapus ${i.menu.nama}`}
                    className={tombolTeks}
                    onClick={() =>
                      hapus(keranjang.filter((k) => k.menuId !== i.menuId))
                    }
                    type="button"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {isi.length > 1 ? (
        <button
          className={`${tombolTeks} mt-3`}
          onClick={() => hapus([])}
          type="button"
        >
          Kosongkan keranjang
        </button>
      ) : null}
    </>
  );
}

export function LembarKeranjang({
  idToko,
  katalog,
  keranjang,
  buka,
  onTutup,
  onUbah,
}: {
  idToko: string;
  katalog: MenuKatalog[];
  keranjang: ItemKeranjang[];
  buka: boolean;
  onTutup: () => void;
  onUbah: (keranjang: ItemKeranjang[]) => void;
}) {
  const isi = denganMenu(keranjang, katalog);
  const total = hitungTotal(isi);

  return (
    <Lembar
      buka={buka}
      judul={isi.length > 0 ? "Keranjang" : "Keranjang masih kosong"}
      kaki={
        isi.length > 0 ? (
          <>
            <div className="flex items-baseline justify-between gap-4">
              <span>Subtotal, belum termasuk ongkir</span>
              <span className={`${judul} text-[1.5rem]`}>
                {formatRupiah(total)}
              </span>
            </div>
            <Link
              className={`${tombolGelap} mt-3 w-full`}
              href={`/checkout?toko=${idToko}`}
            >
              Lanjut ke checkout
            </Link>
            <p className="mt-2 text-[0.875rem] leading-snug">
              Checkout masih simulasi, tanpa pembayaran. Isi keranjang tersimpan
              di perangkat ini.
            </p>
          </>
        ) : null
      }
      onTutup={onTutup}
    >
      <DaftarKeranjang
        katalog={katalog}
        keranjang={keranjang}
        onUbah={onUbah}
      />
      {isi.length === 0 ? (
        <>
          <p className="mt-3">Pilih paket di menu, lalu atur jumlah porsinya.</p>
          <button
            className={`${tombolGelap} mt-5`}
            onClick={onTutup}
            type="button"
          >
            Kembali ke menu
          </button>
        </>
      ) : null}
    </Lembar>
  );
}
