"use client";

import { Minus, Plus, ShoppingBag, Trash, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect } from "react";
import {
  formatRupiah,
  type ItemKeranjang,
  type MenuKatalog,
} from "./data-toko";

export function DrawerKeranjang({
  buka,
  keranjang,
  katalog,
  onTutup,
  onUbahJumlah,
  onHapusItem,
  onKosongkan,
}: {
  buka: boolean;
  keranjang: ItemKeranjang[];
  katalog: MenuKatalog[];
  onTutup: () => void;
  onUbahJumlah: (menuId: string, delta: number) => void;
  onHapusItem: (menuId: string) => void;
  onKosongkan: () => void;
}) {
  useEffect(() => {
    if (!buka) return;
    function tanganiTombol(event: KeyboardEvent) {
      if (event.key === "Escape") onTutup();
    }
    window.addEventListener("keydown", tanganiTombol);
    return () => window.removeEventListener("keydown", tanganiTombol);
  }, [buka, onTutup]);

  const itemLengkap = keranjang
    .map((item) => {
      const menu = katalog.find((m) => m.id === item.menuId);
      if (!menu) return null;
      return { ...item, menu, subtotal: menu.hargaPerPorsi * item.jumlahPorsi };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const totalPorsi = itemLengkap.reduce((acc, item) => acc + item.jumlahPorsi, 0);
  const totalHarga = itemLengkap.reduce((acc, item) => acc + item.subtotal, 0);

  return (
    <AnimatePresence>
      {buka ? (
        <div
          aria-label="Keranjang belanja"
          aria-modal="true"
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
        >
          <motion.button
            animate={{ opacity: 1 }}
            aria-label="Tutup keranjang"
            className="absolute inset-0 cursor-default bg-black/40"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            onClick={onTutup}
            transition={{ duration: 0.2 }}
            type="button"
          />

          <motion.aside
            animate={{ x: 0 }}
            className="relative flex h-full w-full max-w-[420px] flex-col bg-white shadow-2xl"
            exit={{ x: "100%" }}
            initial={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
          >
            <div className="flex items-center justify-between border-b border-[#e5e9e5] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag
                  aria-hidden="true"
                  className="text-[#015f1d]"
                  size={20}
                  weight="fill"
                />
                <h2 className="text-[16px] leading-6 font-semibold text-[#101010]">
                  Keranjang Pesanan
                </h2>
                {totalPorsi > 0 ? (
                  <span className="rounded-full bg-[#dce9de] px-2 py-0.5 text-[12px] font-medium text-[#015f1d]">
                    {totalPorsi} porsi
                  </span>
                ) : null}
              </div>
              <button
                aria-label="Tutup keranjang"
                className="grid size-8 place-items-center rounded-full text-[#4a4a4a] hover:bg-[#f2f2f2] hover:text-[#101010] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d]"
                onClick={onTutup}
                type="button"
              >
                <X aria-hidden="true" size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {itemLengkap.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <span className="grid size-12 place-items-center rounded-full bg-[#f2f4f2] text-[#4a4a4a]">
                    <ShoppingBag aria-hidden="true" size={24} />
                  </span>
                  <p className="mt-4 text-[15px] font-medium text-[#101010]">
                    Keranjang masih kosong
                  </p>
                  <p className="mt-1 max-w-[28ch] text-[13px] leading-5 text-[#5d685f]">
                    Pilih menu Langganan atau Katering Acara untuk mulai
                    menyusun pesanan Anda.
                  </p>
                  <button
                    className="mt-5 rounded-full bg-[#101010] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#2a2a2a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d]"
                    onClick={onTutup}
                    type="button"
                  >
                    Lihat menu
                  </button>
                </div>
              ) : (
                <ul className="space-y-3">
                  {itemLengkap.map((item) => (
                    <li
                      className="rounded-2xl border border-[#e5e9e5] p-3.5"
                      key={item.menuId}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[14px] leading-5 font-medium text-[#101010]">
                            {item.menu.nama}
                          </p>
                          <p className="mt-0.5 text-[12px] text-[#5d685f]">
                            {formatRupiah(item.menu.hargaPerPorsi)}{" "}
                            {item.menu.labelPorsi} · min.{" "}
                            {item.menu.minimalPorsi}
                          </p>
                        </div>
                        <button
                          aria-label={`Hapus ${item.menu.nama}`}
                          className="grid size-7 shrink-0 place-items-center rounded-lg text-[#6a6a6a] hover:bg-[#fdf2f2] hover:text-[#991b1b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d]"
                          onClick={() => onHapusItem(item.menuId)}
                          type="button"
                        >
                          <Trash aria-hidden="true" size={15} />
                        </button>
                      </div>

                      {item.catatan ? (
                        <p className="mt-2 rounded-lg bg-[#f4f6f4] px-2.5 py-1.5 text-[12px] text-[#465249]">
                          Catatan: {item.catatan}
                        </p>
                      ) : null}

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-[#d8ded8] bg-white p-0.5">
                          <button
                            aria-label={`Kurangi porsi ${item.menu.nama}`}
                            className="grid size-7 place-items-center rounded-full text-[#101010] hover:bg-[#f2f4f2] disabled:opacity-40"
                            disabled={item.jumlahPorsi <= item.menu.minimalPorsi}
                            onClick={() => onUbahJumlah(item.menuId, -1)}
                            type="button"
                          >
                            <Minus aria-hidden="true" size={13} />
                          </button>
                          <span className="min-w-10 text-center text-[13px] font-medium text-[#101010]">
                            {item.jumlahPorsi}
                          </span>
                          <button
                            aria-label={`Tambah porsi ${item.menu.nama}`}
                            className="grid size-7 place-items-center rounded-full text-[#101010] hover:bg-[#f2f4f2]"
                            onClick={() => onUbahJumlah(item.menuId, 1)}
                            type="button"
                          >
                            <Plus aria-hidden="true" size={13} />
                          </button>
                        </div>

                        <p className="text-[14px] font-semibold text-[#101010]">
                          {formatRupiah(item.subtotal)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {itemLengkap.length > 0 ? (
              <div className="border-t border-[#e5e9e5] bg-[#fafbfa] px-5 py-4">
                <div className="flex items-center justify-between text-[14px]">
                  <span className="text-[#5d685f]">Estimasi subtotal</span>
                  <span className="text-[17px] font-semibold text-[#101010]">
                    {formatRupiah(totalHarga)}
                  </span>
                </div>
                <p className="mt-1.5 text-[12px] leading-[18px] text-[#5d685f]">
                  Belum termasuk ongkir. Login pelanggan diperlukan saat lanjut
                  ke checkout (fitur checkout &amp; pembayaran menyusul).
                </p>

                <div className="mt-4 flex flex-col gap-2">
                  <Link
                    className="inline-flex h-10 w-full items-center justify-center rounded-full bg-[#015f1d] px-5 text-[14px] font-semibold text-white no-underline hover:bg-[#014d18] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d]"
                    href="/masuk"
                    onClick={onTutup}
                  >
                    Masuk untuk lanjut checkout
                  </Link>
                  <button
                    className="inline-flex h-9 w-full items-center justify-center rounded-full border border-[#d8ded8] bg-white px-4 text-[13px] font-medium text-[#465249] hover:bg-[#f2f4f2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d]"
                    onClick={onKosongkan}
                    type="button"
                  >
                    Kosongkan keranjang
                  </button>
                </div>
              </div>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
