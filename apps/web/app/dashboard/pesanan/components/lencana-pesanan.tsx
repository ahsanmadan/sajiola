import type { StatusPembayaran, StatusProduksi } from "./data-pesanan";

export function LencanaPembayaran({ status }: { status: StatusPembayaran }) {
  const gaya =
    status === "Lunas"
      ? "bg-[#cdf0cd] font-medium text-[#0f5f1f]"
      : status === "DP Dibayar"
        ? "bg-[#e8f4fb] font-medium text-[#1b5e8a]"
        : "bg-[#f2f2f2] font-medium text-[#4a4a4a]";

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-lg px-2 py-1 text-[12px] leading-[18px] whitespace-nowrap ${gaya}`}
    >
      {status}
    </span>
  );
}

export function LencanaProduksi({ status }: { status: StatusProduksi }) {
  const gaya =
    status === "Selesai"
      ? "bg-[#cdf0cd] text-[#0f5f1f]"
      : status === "Diproses"
        ? "bg-[#e8f4fb] text-[#1b5e8a]"
        : status === "Siap Diproduksi"
          ? "bg-[#fef3c7] text-[#854d0e]"
          : "bg-[#f2f2f2] text-[#4a4a4a]";

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-lg px-2 py-1 text-[12px] leading-[18px] whitespace-nowrap ${gaya}`}
    >
      {status}
    </span>
  );
}
