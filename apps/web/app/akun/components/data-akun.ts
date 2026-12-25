export interface ProfilPelanggan {
  nama: string;
  email: string;
  noHp: string;
  pantangan: string[];
}

export interface AlamatPelanggan {
  id: string;
  label: string;
  penerima: string;
  noHp: string;
  alamatLengkap: string;
  patokan: string;
  latitude: string;
  longitude: string;
  utama: boolean;
}

export interface JadwalKirim {
  id: string;
  tanggal: string;
  jam: string;
  menu: string;
  dilewati: boolean;
  terkunci: boolean;
}

export interface LanggananAktif {
  kode: string;
  namaPaket: string;
  totalPorsi: number;
  sisaPorsi: number;
  jadwalRutin: string;
  status: "Aktif" | "Dijeda";
  jadwalMendatang: JadwalKirim[];
}

export interface LangkahTimeline {
  judul: string;
  waktu: string;
  selesai: boolean;
  aktif?: boolean;
}

export interface RiwayatPesanan {
  id: string;
  kode: string;
  judul: string;
  jenis: "Katering Acara" | "Langganan";
  tanggalKirim: string;
  jumlahPorsi: number;
  totalHarga: number;
  statusPembayaran: "Lunas" | "DP Dibayar" | "Menunggu DP";
  timeline: LangkahTimeline[];
}

export interface DataAkunTersimpan {
  profil: ProfilPelanggan;
  alamat: AlamatPelanggan[];
  langganan: LanggananAktif;
}

export const KUNCI_AKUN = "sajiola_akun_pelanggan_v1";

export const profilAwal: ProfilPelanggan = {
  nama: "Siti Rahma",
  email: "siti.rahma@contoh.id",
  noHp: "0812-3456-7890",
  pantangan: ["Tanpa Kacang", "Tidak Pedas"],
};

export const alamatAwal: AlamatPelanggan[] = [
  {
    id: "alm-1",
    label: "Rumah",
    penerima: "Siti Rahma",
    noHp: "0812-3456-7890",
    alamatLengkap: "Jl. Kemang Raya No. 42, Jakarta Selatan",
    patokan: "Pagar hijau sebelah apotek",
    latitude: "-6.260718",
    longitude: "106.815345",
    utama: true,
  },
  {
    id: "alm-2",
    label: "Kantor",
    penerima: "Siti Rahma (Resepsionis Lt. 12)",
    noHp: "0812-3456-7890",
    alamatLengkap: "Graha Sudirman Lt. 12, Jakarta Pusat",
    patokan: "Titip di lobi selatan",
    latitude: "-6.218215",
    longitude: "106.814122",
    utama: false,
  },
];

export const langgananAwal: LanggananAktif = {
  kode: "LGN-2026-014",
  namaPaket: "Paket Harian Ayam Panggang Madu",
  totalPorsi: 20,
  sisaPorsi: 12,
  jadwalRutin: "Senin – Jumat · 11:30 WIB",
  status: "Aktif",
  jadwalMendatang: [
    {
      id: "jdw-1",
      tanggal: "2026-12-26",
      jam: "11:30",
      menu: "Ayam Panggang Madu + Tumis Buncis",
      dilewati: false,
      terkunci: true,
    },
    {
      id: "jdw-2",
      tanggal: "2026-12-28",
      jam: "11:30",
      menu: "Ikan Dori Asam Manis + Sayur Sop",
      dilewati: false,
      terkunci: false,
    },
    {
      id: "jdw-3",
      tanggal: "2026-12-29",
      jam: "11:30",
      menu: "Empal Daging Empuk + Tumis Labu",
      dilewati: false,
      terkunci: false,
    },
  ],
};

export const riwayatAwal: RiwayatPesanan[] = [
  {
    id: "ord-1",
    kode: "ACR-2026-019",
    judul: "Prasmanan Nusantara Acara Syukuran",
    jenis: "Katering Acara",
    tanggalKirim: "2026-12-26",
    jumlahPorsi: 50,
    totalHarga: 3750000,
    statusPembayaran: "Lunas",
    timeline: [
      { judul: "Dipesan", waktu: "20 Des · 09:15", selesai: true },
      { judul: "Diproses Dapur", waktu: "26 Des · 08:00", selesai: true },
      {
        judul: "Dalam Pengantaran",
        waktu: "26 Des · 10:45",
        selesai: false,
        aktif: true,
      },
      { judul: "Selesai", waktu: "Estimasi 11:30", selesai: false },
    ],
  },
  {
    id: "ord-2",
    kode: "LGN-2026-014",
    judul: "Paket Harian Ayam Panggang Madu (20 Porsi)",
    jenis: "Langganan",
    tanggalKirim: "2026-12-24",
    jumlahPorsi: 1,
    totalHarga: 560000,
    statusPembayaran: "Lunas",
    timeline: [
      { judul: "Dipesan", waktu: "15 Des · 14:20", selesai: true },
      { judul: "Diproses Dapur", waktu: "24 Des · 09:30", selesai: true },
      { judul: "Dalam Pengantaran", waktu: "24 Des · 11:05", selesai: true },
      { judul: "Selesai", waktu: "24 Des · 11:28", selesai: true },
    ],
  },
];

const pemformatRupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const pemformatTanggal = new Intl.DateTimeFormat("id-ID", {
  weekday: "short",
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

export function tautanGoogleMaps(
  alamat: Pick<AlamatPelanggan, "latitude" | "longitude" | "alamatLengkap">,
): string {
  const lat = Number(alamat.latitude);
  const lng = Number(alamat.longitude);
  if (
    alamat.latitude.trim() !== "" &&
    alamat.longitude.trim() !== "" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng)
  ) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(alamat.alamatLengkap)}`;
}
