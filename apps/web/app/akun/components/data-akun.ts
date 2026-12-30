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
  /** Slug usaha yang mengirim. */
  toko: string;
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
  /** Slug usaha yang menerima pesanan. */
  toko: string;
  judul: string;
  jenis: "Katering Acara" | "Langganan";
  tanggalKirim: string;
  jumlahPorsi: number;
  totalHarga: number;
  statusPembayaran: "Lunas" | "DP Dibayar" | "Menunggu DP" | "Belum dibayar";
  /** Pengganti kalimat "Dibeli/Dikirim ..." bila diisi. */
  waktu?: string;
  /** Baris rincian tambahan di bawah harga. */
  rincian?: string[];
  /** Ongkir belum ditentukan penjual, jadi harga belum termasuk ongkir. */
  belumOngkir?: true;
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

export const infoLangganan = {
  kode: "LGN-2026-014",
  toko: "aisyah-food-healthy",
  namaPaket: "Paket Harian Ayam Panggang Madu",
  totalPorsi: 20,
  sisaPorsi: 12,
  jadwalRutin: "Senin sampai Jumat, 11.30 WIB",
};

const menuContoh = [
  "Ayam Panggang Madu + Tumis Buncis",
  "Ikan Dori Asam Manis + Sayur Sop",
  "Empal Daging Empuk + Tumis Labu",
  "Ayam Bakar Kecap + Cah Kangkung",
  "Telur Balado + Sayur Asem",
];

function geserHari(dasar: Date, hari: number) {
  const nilai = new Date(dasar);
  nilai.setDate(nilai.getDate() + hari);
  return nilai;
}

export function isoTanggal(nilai: Date): string {
  const bulan = String(nilai.getMonth() + 1).padStart(2, "0");
  const hari = String(nilai.getDate()).padStart(2, "0");
  return `${nilai.getFullYear()}-${bulan}-${hari}`;
}

/**
 * Data contoh: lima hari kerja mulai hari ini. Pengiriman hari ini dianggap
 * sudah terkunci. Jam batas perubahan yang sebenarnya ditetapkan per usaha.
 */
export function buatJadwalContoh(hariIni: Date): JadwalKirim[] {
  const hasil: JadwalKirim[] = [];
  for (let geser = 0; hasil.length < menuContoh.length; geser += 1) {
    const tanggal = geserHari(hariIni, geser);
    if (tanggal.getDay() === 0 || tanggal.getDay() === 6) continue;
    hasil.push({
      id: isoTanggal(tanggal),
      tanggal: isoTanggal(tanggal),
      jam: "11:30",
      menu: menuContoh[hasil.length],
      dilewati: false,
      terkunci: geser === 0,
    });
  }
  return hasil;
}

/**
 * Tanggal porsi terakhir bila satu porsi dikirim tiap hari kerja sejak `mulai`.
 * shortcut: libur nasional belum dihitung, ganti saat kalender usaha tersedia.
 */
export function perkiraanPorsiTerakhir(
  mulai: string,
  sisaPorsi: number,
  dilewati: string[],
): string | null {
  if (!mulai || sisaPorsi < 1) return null;
  const dasar = new Date(`${mulai}T00:00:00`);
  let sisa = sisaPorsi;
  for (let geser = 0; ; geser += 1) {
    const tanggal = geserHari(dasar, geser);
    if (tanggal.getDay() === 0 || tanggal.getDay() === 6) continue;
    const iso = isoTanggal(tanggal);
    if (dilewati.includes(iso)) continue;
    sisa -= 1;
    if (sisa === 0) return iso;
  }
}

export function buatRiwayatContoh(hariIni: Date): RiwayatPesanan[] {
  const format = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  });
  const hari = (geser: number) => format.format(geserHari(hariIni, geser));

  return [
    {
      id: "ord-1",
      kode: "ACR-2026-019",
      toko: "pesta-rasa",
      judul: "Prasmanan Syukuran",
      jenis: "Katering Acara",
      tanggalKirim: isoTanggal(geserHari(hariIni, 3)),
      jumlahPorsi: 50,
      totalHarga: 3750000,
      statusPembayaran: "Lunas",
      timeline: [
        { judul: "Dipesan", waktu: `${hari(-6)} · 09:15`, selesai: true },
        { judul: "Dibayar", waktu: `${hari(-5)} · 14:02`, selesai: true },
        {
          judul: "Menunggu dimasak",
          waktu: `Dimasak ${hari(3)}`,
          selesai: false,
          aktif: true,
        },
        { judul: "Diantar", waktu: hari(3), selesai: false },
      ],
    },
    {
      id: "ord-2",
      kode: "LGN-2026-014",
      toko: "aisyah-food-healthy",
      judul: "Paket Harian Ayam Panggang Madu",
      jenis: "Langganan",
      tanggalKirim: isoTanggal(geserHari(hariIni, -14)),
      jumlahPorsi: 20,
      totalHarga: 560000,
      statusPembayaran: "Lunas",
      timeline: [
        { judul: "Dipesan", waktu: `${hari(-14)} · 14:20`, selesai: true },
        { judul: "Dibayar", waktu: `${hari(-14)} · 14:31`, selesai: true },
        { judul: "Paket aktif", waktu: hari(-13), selesai: true },
      ],
    },
  ];
}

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

/**
 * Menggabungkan hasil formulir alamat ke daftar. Id yang sudah ada menggantikan
 * item di tempatnya, id baru ditambahkan di akhir. Alamat pertama otomatis
 * utama, dan menjadikan alamat utama akan melepas utama yang lain.
 */
export function pasangAlamat(
  daftar: AlamatPelanggan[],
  form: AlamatPelanggan,
  idBaru: string,
): AlamatPelanggan[] {
  const lama = daftar.find((a) => a.id === form.id);
  const item: AlamatPelanggan = {
    ...form,
    id: form.id || idBaru,
    utama: form.utama || Boolean(lama?.utama) || daftar.length === 0,
  };
  const lain = daftar.map((a) => (item.utama ? { ...a, utama: false } : a));
  return lama
    ? lain.map((a) => (a.id === item.id ? item : a))
    : [...lain, item];
}
