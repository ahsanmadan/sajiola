import type { StatusHalaman } from "@/app/_pelanggan/halaman-lain";

const warna: Record<StatusHalaman, string> = {
  Terlihat: "bg-[#cdf0cd] text-[#0f5f1f]",
  Tersembunyi: "bg-[#ececec] text-[#4a4a4a]",
  Draf: "bg-[#ffe9b8] text-[#6b4a00]",
};

export function Status({ nilai }: { nilai: StatusHalaman }) {
  return (
    <span
      className={`w-fit rounded-lg px-2 py-0.5 text-[12px] leading-[18px] font-medium ${warna[nilai]}`}
    >
      {nilai}
    </span>
  );
}
