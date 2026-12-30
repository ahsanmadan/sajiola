export const fokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]";

/** Cepat di awal lalu melambat, dipakai semua gerak sorot di halaman ini. */
export const gerak =
  "duration-400 ease-[cubic-bezier(0.2,0.8,0,1)] motion-reduce:transition-none";

const pil = `inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] leading-5 font-semibold whitespace-nowrap text-[#101010] no-underline transition-[background-color,box-shadow] max-md:h-11 ${gerak} ${fokus}`;

/** Tombol di bilah atas, terangkat tipis dari latar putih. */
export const pilTerang = `${pil} bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.07),0_2px_20px_rgba(0,0,0,0.03)] hover:bg-[#f7f7f7] hover:shadow-[0_0_0_1px_rgba(0,0,0,0.12),0_2px_20px_rgba(0,0,0,0.06)]`;

/** Tombol di samping isi. */
export const pilAbu = `${pil} bg-[#ebebeb] hover:bg-[#dcdcdc] active:bg-[#d0d0d0]`;

export const alamatEditor = "/dashboard/toko-online/atur";
