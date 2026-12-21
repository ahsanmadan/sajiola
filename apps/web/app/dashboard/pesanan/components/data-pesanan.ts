export type StatusPembayaran = "Belum DP" | "DP Dibayar" | "Lunas";

export type StatusProduksi =
  | "Menunggu Pelunasan"
  | "Siap Diproduksi"
  | "Diproses"
  | "Selesai";

export interface PesananAcara {
  id: string;
  kode: string;
  namaAcara: string;
  pelanggan: string;
  kontak: string;
  paket: string;
  tanggalKirim: string;
  jamKirim: string;
  lokasi: string;
  jumlahPorsi: number;
  totalHarga: number;
  nominalDp: number;
  tenggatPelunasan: string;
  statusPembayaran: StatusPembayaran;
  statusProduksi: StatusProduksi;
  catatan: string;
}

export const opsiStatusPembayaran: StatusPembayaran[] = [
  "Belum DP",
  "DP Dibayar",
  "Lunas",
];

export const opsiStatusProduksi: StatusProduksi[] = [
  "Menunggu Pelunasan",
  "Siap Diproduksi",
  "Diproses",
  "Selesai",
];

export const opsiPaketAcara = [
  "Nasi Box Reguler",
  "Nasi Box Premium",
  "Prasmanan Silver",
  "Prasmanan Gold",
  "Tumpeng Syukuran",
  "Snack Box Rapat",
];

export const pesananAwal: PesananAcara[] = [
  {
    id: "psn-1",
    kode: "ACR-2026-001",
    namaAcara: "Rapat Kerja Tahunan PT Sinar Pagi",
    pelanggan: "Rina Wulandari",
    kontak: "0812-3400-1122",
    paket: "Nasi Box Premium",
    tanggalKirim: "2026-12-26",
    jamKirim: "11:30",
    lokasi: "Jl. Sudirman No. 45, Gedung Graha Lt. 4",
    jumlahPorsi: 120,
    totalHarga: 4800000,
    nominalDp: 2400000,
    tenggatPelunasan: "2026-12-24",
    statusPembayaran: "DP Dibayar",
    statusProduksi: "Menunggu Pelunasan",
    catatan: "15 porsi tanpa sambal terpisah.",
  },
  {
    id: "psn-2",
    kode: "ACR-2026-002",
    namaAcara: "Syukuran Rumah Keluarga Pratama",
    pelanggan: "Budi Pratama",
    kontak: "0857-9088-3344",
    paket: "Prasmanan Gold",
    tanggalKirim: "2026-12-28",
    jamKirim: "09:00",
    lokasi: "Perumahan Griya Asri Blok C2 No. 8",
    jumlahPorsi: 80,
    totalHarga: 6400000,
    nominalDp: 6400000,
    tenggatPelunasan: "2026-12-25",
    statusPembayaran: "Lunas",
    statusProduksi: "Siap Diproduksi",
    catatan: "Tambahkan meja pemanas untuk 4 lauk utama.",
  },
  {
    id: "psn-3",
    kode: "ACR-2026-003",
    namaAcara: "Workshop Desain Komunitas Kampus",
    pelanggan: "Nadia Putri",
    kontak: "0821-7766-5501",
    paket: "Snack Box Rapat",
    tanggalKirim: "2026-12-23",
    jamKirim: "08:00",
    lokasi: "Aula Gedung D Lt. 2",
    jumlahPorsi: 150,
    totalHarga: 2700000,
    nominalDp: 2700000,
    tenggatPelunasan: "2026-12-21",
    statusPembayaran: "Lunas",
    statusProduksi: "Diproses",
    catatan: "Sertakan air mineral botol 330ml di setiap box.",
  },
  {
    id: "psn-4",
    kode: "ACR-2026-004",
    namaAcara: "Pengajian Rutin RT 04",
    pelanggan: "Siti Aminah",
    kontak: "0813-6611-2290",
    paket: "Nasi Box Reguler",
    tanggalKirim: "2026-12-30",
    jamKirim: "15:30",
    lokasi: "Masjid Al-Ikhlas, Jl. Melati No. 12",
    jumlahPorsi: 60,
    totalHarga: 1800000,
    nominalDp: 0,
    tenggatPelunasan: "2026-12-27",
    statusPembayaran: "Belum DP",
    statusProduksi: "Menunggu Pelunasan",
    catatan: "Menunggu konfirmasi DP minimal 30%.",
  },
  {
    id: "psn-5",
    kode: "ACR-2026-005",
    namaAcara: "Acara Pisah Sambut Divisi Keuangan",
    pelanggan: "Andi Saputra",
    kontak: "0878-4455-9900",
    paket: "Prasmanan Silver",
    tanggalKirim: "2026-12-19",
    jamKirim: "12:00",
    lokasi: "Kantor Pusat Jl. Ahmad Yani No. 101",
    jumlahPorsi: 100,
    totalHarga: 5500000,
    nominalDp: 5500000,
    tenggatPelunasan: "2026-12-16",
    statusPembayaran: "Lunas",
    statusProduksi: "Selesai",
    catatan: "Pengiriman dan pengambilan alat sudah selesai.",
  },
];

const pemformatRupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const pemformatTanggal = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatRupiah(nominal: number): string {
  return pemformatRupiah.format(Number.isFinite(nominal) ? nominal : 0);
}

export function formatTanggal(tanggal: string): string {
  if (!tanggal) return "-";
  const nilai = new Date(`${tanggal}T00:00:00`);
  if (Number.isNaN(nilai.getTime())) return tanggal;
  return pemformatTanggal.format(nilai);
}

export function hitungSisaTagihan(pesanan: Pick<PesananAcara, "totalHarga" | "nominalDp" | "statusPembayaran">): number {
  if (pesanan.statusPembayaran === "Lunas") return 0;
  return Math.max(0, pesanan.totalHarga - pesanan.nominalDp);
}

export function statusProduksiAwal(statusPembayaran: StatusPembayaran): StatusProduksi {
  return statusPembayaran === "Lunas" ? "Siap Diproduksi" : "Menunggu Pelunasan";
}

export function buatKodePesanan(daftarPesanan: Pick<PesananAcara, "kode">[]): string {
  const nomorTerbesar = daftarPesanan.reduce((maks, item) => {
    const cocok = item.kode.match(/(\d+)$/);
    const nomor = cocok ? Number(cocok[1]) : 0;
    return Math.max(maks, nomor);
  }, 0);
  const urutan = String(nomorTerbesar + 1).padStart(3, "0");
  return `ACR-2026-${urutan}`;
}
