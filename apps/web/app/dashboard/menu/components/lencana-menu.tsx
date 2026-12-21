import type { JenisLayanan } from "./data-menu";

export function LencanaLayanan({ layanan }: { layanan: JenisLayanan }) {
  const gaya =
    layanan === "Langganan"
      ? "bg-[#cdf0cd] font-medium text-[#0f5f1f]"
      : layanan === "Katering Acara"
        ? "bg-[#e8f4fb] font-medium text-[#1b5e8a]"
        : "bg-[#fef3c7] font-medium text-[#854d0e]";

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-lg px-2 py-1 text-[12px] leading-[18px] whitespace-nowrap ${gaya}`}
    >
      {layanan}
    </span>
  );
}

export function LencanaStatusMenu({ aktif }: { aktif: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-lg px-2 py-1 text-[12px] leading-[18px] whitespace-nowrap ${
        aktif
          ? "bg-[#cdf0cd] font-medium text-[#0f5f1f]"
          : "bg-[#f2f2f2] text-[#4a4a4a]"
      }`}
    >
      {aktif ? "Aktif" : "Nonaktif"}
    </span>
  );
}
