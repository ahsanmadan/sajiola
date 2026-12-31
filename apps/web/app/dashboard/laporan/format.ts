import type { Rentang } from "../../_usaha/analitik";

const tulis = (tanggal: string, opsi: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("id-ID", opsi).format(new Date(`${tanggal}T12:00`));

export const tanggalPendek = (t: string) =>
  tulis(t, { day: "numeric", month: "short" });
export const hariPendek = (t: string) => tulis(t, { weekday: "short" });

/** "31 Des 2026", "1 sampai 7 Des 2026", atau "28 Des 2026 sampai 3 Jan 2027". */
export function tulisRentang({ dari, sampai }: Rentang) {
  const akhir = `${tanggalPendek(sampai)} ${sampai.slice(0, 4)}`;
  if (dari === sampai) return akhir;
  if (dari.slice(0, 7) === sampai.slice(0, 7)) {
    return `${Number(dari.slice(8))} sampai ${akhir}`;
  }
  const tahun = dari.slice(0, 4) === sampai.slice(0, 4) ? "" : ` ${dari.slice(0, 4)}`;
  return `${tanggalPendek(dari)}${tahun} sampai ${akhir}`;
}

export const tulisHari = (t: string) =>
  tulis(t, { weekday: "long", day: "numeric", month: "long" });

export const angka = (n: number) => new Intl.NumberFormat("id-ID").format(n);
/** Untuk sumbu grafik, misalnya "Rp 1,5 jt". */
export const rupiahRingkas = (n: number) =>
  n === 0
    ? "Rp 0"
    : `Rp ${new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 1 })
        .format(n)
        .replace(/ /g, " ")}`;
export const persen = (n: number, desimal = 0) =>
  new Intl.NumberFormat("id-ID", {
    style: "percent",
    maximumFractionDigits: desimal,
  }).format(n);
