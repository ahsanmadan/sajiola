// Sanggup tidaknya dapur menerima pesanan baru untuk satu tanggal.
import { porsiMendatang } from "./analitik";
import type { AturanUsaha } from "./aturan-usaha";
import {
  muatLangganan,
  tanggalIso,
  tanggalTerbuka,
  type DataLangganan,
} from "./langganan";
import { muatPesanan, type PaketPesanan, type Pesanan } from "./pesanan";

const hari = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long" });

/**
 * Pesan kesalahan bila tanggalnya sudah ditutup atau dapurnya penuh, atau
 * `null` bila boleh. Paket Langganan tidak dihitung ke kapasitas, karena
 * porsinya dibagi ke banyak hari setelah jadwalnya diatur.
 */
export function periksaDapur(
  {
    tanggal,
    paket,
    kapasitas,
  }: {
    tanggal: string;
    paket: Pick<PaketPesanan, "layanan" | "jumlahPorsi">[];
    kapasitas: AturanUsaha["kapasitas"];
  },
  pesanan: Pesanan[],
  langganan: DataLangganan,
  kini: Date,
): string | null {
  const terbuka = tanggalTerbuka(langganan.batas, kini);
  if (tanggal < terbuka) {
    return `Pesanan untuk tanggal itu sudah ditutup. Pilih ${hari.format(new Date(`${terbuka}T00:00`))} atau sesudahnya.`;
  }
  const porsi = paket.reduce(
    (n, p) => n + (p.layanan === "Langganan" ? 0 : p.jumlahPorsi),
    0,
  );
  if (kapasitas === null || porsi === 0) return null;
  const jarak = Math.round(
    (Date.parse(`${tanggal}T12:00`) - Date.parse(`${tanggalIso(kini)}T12:00`)) /
      86_400_000,
  );
  const terpakai = porsiMendatang(pesanan, langganan, kini, jarak + 1).at(-1)!;
  const sisa = Math.max(0, kapasitas - terpakai.langganan - terpakai.acara);
  if (porsi <= sisa) return null;
  return sisa === 0
    ? "Dapur sudah penuh pada tanggal itu. Pilih tanggal lain."
    : `Dapur hanya sanggup ${sisa} porsi lagi pada tanggal itu. Kurangi porsi atau pilih tanggal lain.`;
}

export const muatDapur = (idUsaha: string) => ({
  pesanan: muatPesanan(idUsaha),
  langganan: muatLangganan(idUsaha),
});
