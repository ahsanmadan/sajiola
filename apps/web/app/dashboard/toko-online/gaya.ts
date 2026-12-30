export const fokus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#101010]";

/** Cepat di awal lalu melambat, dipakai semua gerak sorot di halaman ini. */
export const gerak =
  "duration-400 ease-[cubic-bezier(0.2,0.8,0,1)] motion-reduce:transition-none";

const pil = `inline-flex h-7 shrink-0 cursor-pointer items-center justify-center gap-1 rounded-full px-3 text-xs leading-4 font-medium whitespace-nowrap no-underline transition-[background-color,box-shadow] max-md:h-11 ${gerak} ${fokus}`;

/** Judulnya sejajar dengan halaman dashboard lain: 24 px dari tepi atas. */
export const bilahAtas =
  "sticky top-0 z-20 flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-[#ebebeb] bg-white px-4 py-2 md:min-h-[57px] md:rounded-t-2xl md:px-6 md:pt-4 md:pb-3";

/** Tombol utama halaman. */
export const pilHitam = `${pil} bg-[#101010] text-white hover:bg-[#303030]`;

/** Tombol di bilah atas, terangkat tipis dari latar putih. */
export const pilTerang = `${pil} bg-white text-[#101010] shadow-[0_0_0_1px_rgba(0,0,0,0.07),0_2px_20px_rgba(0,0,0,0.03)] hover:bg-[#f7f7f7] hover:shadow-[0_0_0_1px_rgba(0,0,0,0.12),0_2px_20px_rgba(0,0,0,0.06)]`;

/** Tombol di samping isi. */
export const pilAbu = `${pil} bg-[#ebebeb] text-[#101010] hover:bg-[#dcdcdc] active:bg-[#d0d0d0]`;

export const alamatEditor = "/dashboard/toko-online/atur";
