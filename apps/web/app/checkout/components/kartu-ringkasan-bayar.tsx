"use client";

import { Receipt } from "@phosphor-icons/react";
import {
  formatRupiah,
  ONGKIR_STANDAR,
  type ItemKeranjangCheckout,
  type MenuCheckout,
  type OpsiPembayaran,
} from "./data-checkout";

export interface ItemRingkasan extends ItemKeranjangCheckout {
  menu: MenuCheckout;
  subtotal: number;
}

export function KartuRingkasanBayar({
  itemLengkap,
  opsiBayar,
  onUbahOpsiBayar,
  onKonfirmasi,
  nonaktif,
}: {
  itemLengkap: ItemRingkasan[];
  opsiBayar: OpsiPembayaran;
  onUbahOpsiBayar: (opsi: OpsiPembayaran) => void;
  onKonfirmasi: () => void;
  nonaktif: boolean;
}) {
  const subtotalMenu = itemLengkap.reduce(
    (acc, item) => acc + item.subtotal,
    0,
  );
  const totalKeseluruhan =
    itemLengkap.length > 0 ? subtotalMenu + ONGKIR_STANDAR : 0;
  const bayarSekarang =
    opsiBayar === "DP 50%"
      ? Math.round(totalKeseluruhan * 0.5)
      : totalKeseluruhan;
  const sisaPelunasan = Math.max(0, totalKeseluruhan - bayarSekarang);

  return (
    <aside className="rounded-[20px] border border-[#e5e9e5] bg-white p-5 lg:sticky lg:top-24">
      <div className="flex items-center gap-2">
        <Receipt
          aria-hidden="true"
          className="text-[#015f1d]"
          size={20}
          weight="fill"
        />
        <h2 className="text-[16px] font-semibold text-[#101010]">
          Ringkasan Pembayaran
        </h2>
      </div>

      <ul className="mt-4 space-y-2.5 text-[13px]">
        {itemLengkap.map((item) => (
          <li
            className="flex items-start justify-between gap-3"
            key={item.menuId}
          >
            <div className="min-w-0">
              <p className="font-medium text-[#101010]">{item.menu.nama}</p>
              <p className="text-[12px] text-[#5d685f]">
                {item.jumlahPorsi} porsi ×{" "}
                {formatRupiah(item.menu.hargaPerPorsi)}
              </p>
            </div>
            <span className="shrink-0 font-medium text-[#101010]">
              {formatRupiah(item.subtotal)}
            </span>
          </li>
        ))}
      </ul>

      <div className="my-4 border-t border-dashed border-[#d8ded8]" />

      <dl className="space-y-2 text-[13px]">
        <div className="flex justify-between gap-3">
          <dt className="text-[#5d685f]">Subtotal menu</dt>
          <dd className="font-medium text-[#101010]">
            {formatRupiah(subtotalMenu)}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-[#5d685f]">Estimasi ongkos kirim</dt>
          <dd className="text-[#101010]">
            {itemLengkap.length > 0 ? formatRupiah(ONGKIR_STANDAR) : "Rp0"}
          </dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-[#eef1ee] pt-2 text-[14px]">
          <dt className="font-semibold text-[#101010]">Total tagihan</dt>
          <dd className="font-semibold text-[#101010]">
            {formatRupiah(totalKeseluruhan)}
          </dd>
        </div>
      </dl>

      <div className="mt-4">
        <p className="text-[13px] font-medium text-[#101010]">
          Opsi pembayaran
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(["DP 50%", "Lunas"] as const).map((opsi) => {
            const aktif = opsiBayar === opsi;
            return (
              <button
                className={`h-10 rounded-xl border px-3 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d] ${
                  aktif
                    ? "border-[#015f1d] bg-[#f1f7f2] text-[#015f1d]"
                    : "border-[#d8ded8] bg-white text-[#465249] hover:bg-[#f7f9f7]"
                }`}
                key={opsi}
                onClick={() => onUbahOpsiBayar(opsi)}
                type="button"
              >
                {opsi}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-[#f7f9f7] p-3.5 text-[13px]">
        <div className="flex justify-between gap-3">
          <span className="text-[#465249]">Dibayar sekarang</span>
          <span className="font-bold text-[#015f1d]">
            {formatRupiah(bayarSekarang)}
          </span>
        </div>
        {sisaPelunasan > 0 ? (
          <div className="mt-1 flex justify-between gap-3 text-[12px]">
            <span className="text-[#5d685f]">Sisa pelunasan</span>
            <span className="font-medium text-[#101010]">
              {formatRupiah(sisaPelunasan)}
            </span>
          </div>
        ) : null}
      </div>

      <button
        className="mt-4 inline-flex h-11 w-full items-center justify-center rounded-full bg-[#015f1d] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#014d18] disabled:cursor-not-allowed disabled:bg-[#c4cbc4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#015f1d]"
        disabled={nonaktif}
        onClick={onKonfirmasi}
        type="button"
      >
        Konfirmasi Pesanan
      </button>

      <p className="mt-2.5 text-center text-[11px] leading-4 text-[#5d685f]">
        Simulasi checkout lokal. Integrasi pembayaran (Xendit Sandbox) dan API
        backend menyusul.
      </p>
    </aside>
  );
}
