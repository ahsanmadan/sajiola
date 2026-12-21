"use client";

import {
  CalendarBlank,
  MapPin,
  Phone,
  UsersThree,
} from "@phosphor-icons/react";
import { Dialog } from "@/components/animate-ui/dialog";
import {
  Catatan,
  TombolPil,
} from "@/app/dashboard/pengaturan/components/potongan";
import {
  formatRupiah,
  formatTanggal,
  hitungSisaTagihan,
  type PesananAcara,
  type StatusPembayaran,
  type StatusProduksi,
} from "./data-pesanan";
import { LencanaPembayaran, LencanaProduksi } from "./lencana-pesanan";

export function DialogDetailPesanan({
  pesanan,
  onTutup,
  onEdit,
  onUbahPembayaran,
  onUbahProduksi,
  onHapus,
}: {
  pesanan: PesananAcara | null;
  onTutup: () => void;
  onEdit: (pesanan: PesananAcara) => void;
  onUbahPembayaran: (id: string, status: StatusPembayaran) => void;
  onUbahProduksi: (id: string, status: StatusProduksi) => void;
  onHapus: (id: string) => void;
}) {
  if (!pesanan) return null;

  const sisa = hitungSisaTagihan(pesanan);

  return (
    <Dialog
      buka={Boolean(pesanan)}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <TombolPil
            className="text-[#991b1b] hover:bg-[#fdf2f2]"
            garis
            onClick={() => onHapus(pesanan.id)}
          >
            Hapus
          </TombolPil>
          <div className="flex items-center gap-2">
            <TombolPil garis onClick={() => onEdit(pesanan)}>
              Edit pesanan
            </TombolPil>
            <TombolPil gelap onClick={onTutup}>
              Tutup
            </TombolPil>
          </div>
        </div>
      }
      judul={pesanan.namaAcara}
      onTutup={onTutup}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-[#f2f2f2] px-2 py-1 text-[12px] leading-[18px] font-medium text-[#101010]">
            {pesanan.kode}
          </span>
          <LencanaPembayaran status={pesanan.statusPembayaran} />
          <LencanaProduksi status={pesanan.statusProduksi} />
        </div>

        <div className="grid gap-3 rounded-2xl border border-[#e3e3e3] p-4 sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <CalendarBlank
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-[#4a4a4a]"
              size={18}
            />
            <div>
              <p className="text-[12px] leading-[18px] text-[#4a4a4a]">
                Jadwal kirim
              </p>
              <p className="text-[13px] leading-5 font-medium text-[#101010]">
                {formatTanggal(pesanan.tanggalKirim)} · {pesanan.jamKirim} WIB
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <UsersThree
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-[#4a4a4a]"
              size={18}
            />
            <div>
              <p className="text-[12px] leading-[18px] text-[#4a4a4a]">
                Paket &amp; porsi
              </p>
              <p className="text-[13px] leading-5 font-medium text-[#101010]">
                {pesanan.paket} · {pesanan.jumlahPorsi} porsi
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Phone
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-[#4a4a4a]"
              size={18}
            />
            <div>
              <p className="text-[12px] leading-[18px] text-[#4a4a4a]">
                Pelanggan
              </p>
              <p className="text-[13px] leading-5 font-medium text-[#101010]">
                {pesanan.pelanggan}
              </p>
              {pesanan.kontak ? (
                <p className="text-[12px] leading-[18px] text-[#4a4a4a]">
                  {pesanan.kontak}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <MapPin
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-[#4a4a4a]"
              size={18}
            />
            <div>
              <p className="text-[12px] leading-[18px] text-[#4a4a4a]">
                Lokasi pengantaran
              </p>
              <p className="text-[13px] leading-5 text-[#101010]">
                {pesanan.lokasi || "Belum diisi"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[#f7f7f7] p-4">
          <p className="text-[13px] leading-5 font-semibold text-[#101010]">
            Ringkasan pembayaran
          </p>
          <dl className="mt-2.5 space-y-1.5 text-[13px] leading-5">
            <div className="flex justify-between gap-4">
              <dt className="text-[#4a4a4a]">Total harga</dt>
              <dd className="font-medium text-[#101010]">
                {formatRupiah(pesanan.totalHarga)}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[#4a4a4a]">DP / sudah dibayar</dt>
              <dd className="text-[#101010]">
                {formatRupiah(
                  pesanan.statusPembayaran === "Lunas"
                    ? pesanan.totalHarga
                    : pesanan.nominalDp,
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-[#e3e3e3] pt-1.5">
              <dt className="font-medium text-[#101010]">Sisa tagihan</dt>
              <dd className="font-semibold text-[#015f1d]">
                {formatRupiah(sisa)}
              </dd>
            </div>
            {pesanan.tenggatPelunasan ? (
              <div className="flex justify-between gap-4">
                <dt className="text-[#4a4a4a]">Tenggat pelunasan</dt>
                <dd className="text-[#101010]">
                  {formatTanggal(pesanan.tenggatPelunasan)}
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="mt-3 flex flex-wrap gap-2">
            {pesanan.statusPembayaran !== "Lunas" ? (
              <TombolPil
                gelap
                onClick={() => onUbahPembayaran(pesanan.id, "Lunas")}
              >
                Tandai Lunas
              </TombolPil>
            ) : null}
            {pesanan.statusPembayaran === "Belum DP" ? (
              <TombolPil
                garis
                onClick={() => onUbahPembayaran(pesanan.id, "DP Dibayar")}
              >
                Catat DP 50%
              </TombolPil>
            ) : null}
            {pesanan.statusPembayaran === "Lunas" &&
            pesanan.statusProduksi === "Siap Diproduksi" ? (
              <TombolPil
                garis
                onClick={() => onUbahProduksi(pesanan.id, "Diproses")}
              >
                Mulai produksi
              </TombolPil>
            ) : null}
            {pesanan.statusPembayaran === "Lunas" &&
            pesanan.statusProduksi === "Diproses" ? (
              <TombolPil
                garis
                onClick={() => onUbahProduksi(pesanan.id, "Selesai")}
              >
                Tandai selesai
              </TombolPil>
            ) : null}
          </div>
          <Catatan>
            Verifikasi pembayaran di sini hanya simulasi lokal untuk preview
            dashboard.
          </Catatan>
        </div>

        {pesanan.catatan ? (
          <div>
            <p className="text-[13px] leading-5 font-semibold text-[#101010]">
              Catatan acara
            </p>
            <p className="mt-1 text-[13px] leading-5 text-[#4a4a4a]">
              {pesanan.catatan}
            </p>
          </div>
        ) : null}
      </div>
    </Dialog>
  );
}
