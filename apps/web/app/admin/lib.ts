export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

export type StatusPemilik = "menunggu" | "aktif" | "ditangguhkan" | "ditolak";

export interface PemilikKatering {
  id: string;
  namaPemilik: string;
  namaUsaha: string;
  email: string;
  telepon: string;
  kota: string;
  alamat: string;
  status: StatusPemilik;
  tanggalDaftar: string;
  catatanVerifikasi: string;
}

export interface PaketLangganan {
  id: string;
  nama: string;
  harga: number;
  durasiHari: number;
  periodeLabel: string;
  deskripsi: string;
  fitur: string[];
  aktif: boolean;
  urutan: number;
}

export interface PengaturanPlatform {
  umum: {
    namaPlatform: string;
    emailKontak: string;
    teleponWhatsapp: string;
    alamat: string;
    jamOperasional: string;
  };
  layanan: {
    kateringLanggananAktif: boolean;
    kateringAcaraAktif: boolean;
    cutoffPemesanan: string;
    kapasitasDefault: number;
    dpAcaraPersen: number;
    tenggatPelunasanHari: number;
  };
  pembayaran: {
    metodeDiterima: string[];
    infoRekening: string;
    pajakPersen: number;
    biayaLayanan: number;
  };
  akunVerifikasi: {
    persetujuanOtomatis: boolean;
    syaratDokumen: string;
  };
  notifikasi: {
    emailAdmin: string;
    whatsappAdmin: string;
    notifikasiPendaftarBaru: boolean;
    notifikasiPembayaran: boolean;
  };
}

export interface RingkasanAdmin {
  totalPemilik: number;
  menunggu: number;
  aktif: number;
  ditangguhkan: number;
  ditolak: number;
  paketAktif: number;
  totalPaket: number;
}

export const LABEL_STATUS: Record<StatusPemilik, string> = {
  menunggu: "Menunggu verifikasi",
  aktif: "Aktif",
  ditangguhkan: "Ditangguhkan",
  ditolak: "Ditolak",
};

export function formatRupiah(nilai: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(nilai);
}

export function formatTanggal(iso: string): string {
  const tanggal = new Date(iso);
  if (Number.isNaN(tanggal.getTime())) return iso;
  return tanggal.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export class ApiError extends Error {}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  let respons: Response;
  try {
    respons = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new ApiError(
      `API admin tidak terhubung di ${API_URL}. Jalankan dulu backend-nya: pnpm --filter @sajiola/api dev`,
    );
  }
  const data = (await respons.json().catch(() => null)) as
    | (T & { message?: string | string[] })
    | null;
  if (!respons.ok) {
    const pesan = Array.isArray(data?.message)
      ? data.message.join(", ")
      : data?.message;
    throw new ApiError(pesan ?? `Permintaan gagal (HTTP ${respons.status}).`);
  }
  return data as T;
}
