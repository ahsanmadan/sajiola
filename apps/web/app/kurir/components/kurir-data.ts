export type TahapTugas = "ambil" | "antar" | "selesai" | "gagal";

export type JenisLayanan = "Langganan" | "Katering Acara";

export type UsahaInfo = {
  nama: string;
  pemilik: string;
  dapur: string;
  dapurAlamat: string;
  kemasan: string;
};

export type KurirAkun = {
  nama: string;
  inisial: string;
  email: string;
  telepon: string;
  peran: "Kurir internal";
  aktif: boolean;
};

export type PengaturanKurir = {
  notifikasiTugas: boolean;
  kabarDibaca: boolean;
};

export type RiwayatTugas = {
  status: "" | "diterima" | "gagal";
  gagal: number;
  waktu: string;
  penerima: string;
  alasan: string;
  catatan: string;
  fotoUrl: string;
};

export type TugasKurir = {
  id: string;
  hariOffset: number;
  nama: string;
  jamTiba: string;
  porsi: number;
  jenis: JenisLayanan;
  kurir: string;
  alamatAmbil: string;
  alamat: string;
  lat: number;
  lng: number;
  catatan: string;
  telepon: string;
  isi: [string, string][];
  kemasan: string;
  tahap: TahapTugas;
  zona: string;
  penerima: string;
  fotoUrl: string;
  alasanIdx: number;
  catatanGagal: string;
  riwayat: RiwayatTugas;
};

export type DataKurir = {
  usaha: UsahaInfo;
  kurir: KurirAkun;
  pengaturan: PengaturanKurir;
  tugasList: TugasKurir[];
};

export const STORAGE_KEY = "sajiola-kurir-v3";

export const ALASAN_GAGAL: readonly string[] = [
  "Orangnya tidak ada",
  "Alamat tidak ketemu",
  "Makanan ditolak",
  "Motor bermasalah",
];

export function riwayatKosong(): RiwayatTugas {
  return {
    status: "",
    gagal: 0,
    waktu: "",
    penerima: "",
    alasan: "",
    catatan: "",
    fotoUrl: "",
  };
}

export function buatDataAwal(): DataKurir {
  return {
    usaha: {
      nama: "Aisyah Food Healthy",
      pemilik: "Ahsan Ramadan",
      dapur: "Catering utama",
      dapurAlamat: "Jl. Dr. Sutomo No. 5, Padang",
      kemasan: "Kotak katering 30 × 20 × 15 cm",
    },
    kurir: {
      nama: "Rian Pratama",
      inisial: "RP",
      email: "rian.pratama@sajiola.id",
      telepon: "0812-7744-8899",
      peran: "Kurir internal",
      aktif: true,
    },
    pengaturan: {
      notifikasiTugas: true,
      kabarDibaca: false,
    },
    tugasList: [
      {
        id: "t-1",
        hariOffset: 0,
        nama: "Klinik Bunda Padang",
        jamTiba: "08.30",
        porsi: 35,
        jenis: "Langganan",
        kurir: "rian.pratama@sajiola.id",
        alamatAmbil: "Jl. Dr. Sutomo No. 5, Padang",
        alamat: "Jl. Proklamasi No. 18, Padang",
        lat: -0.9502,
        lng: 100.363,
        catatan: "Serahkan ke meja depan klinik",
        telepon: "0813-6611-2200",
        isi: [
          ["35", "Paket makan sehat"],
          ["35", "Buah potong"],
        ],
        kemasan: "Kotak katering 30 × 20 × 15 cm · 2 dus sedang",
        tahap: "ambil",
        zona: "Padang Selatan",
        penerima: "",
        fotoUrl: "",
        alasanIdx: 0,
        catatanGagal: "",
        riwayat: riwayatKosong(),
      },
      {
        id: "t-2",
        hariOffset: 0,
        nama: "Kantor Dinas Kesehatan",
        jamTiba: "11.30",
        porsi: 120,
        jenis: "Katering Acara",
        kurir: "rian.pratama@sajiola.id",
        alamatAmbil: "Jl. Dr. Sutomo No. 5, Padang",
        alamat: "Jl. Khatib Sulaiman No. 12, Padang",
        lat: -0.9155,
        lng: 100.3595,
        catatan: "Titip satpam, sebut pesanan Sajiola",
        telepon: "0812-3456-7890",
        isi: [
          ["120", "Nasi ayam bakar"],
          ["120", "Buah potong"],
          ["120", "Air mineral"],
        ],
        kemasan: "Kotak katering 30 × 20 × 15 cm · 4 dus besar, 2 dus buah",
        tahap: "ambil",
        zona: "Padang Utara",
        penerima: "",
        fotoUrl: "",
        alasanIdx: 0,
        catatanGagal: "",
        riwayat: riwayatKosong(),
      },
      {
        id: "t-3",
        hariOffset: 0,
        nama: "SDN 05 Sawahan",
        jamTiba: "13.00",
        porsi: 50,
        jenis: "Langganan",
        kurir: "rian.pratama@sajiola.id",
        alamatAmbil: "Jl. Dr. Sutomo No. 5, Padang",
        alamat: "Jl. Sawahan No. 22, Padang",
        lat: -0.9412,
        lng: 100.3712,
        catatan: "Antar ke ruang guru lantai 1",
        telepon: "0812-8899-4411",
        isi: [
          ["50", "Paket makan siang sehat"],
          ["50", "Buah potong"],
        ],
        kemasan: "Kotak katering 30 × 20 × 15 cm · 3 dus sedang",
        tahap: "ambil",
        zona: "Padang Timur",
        penerima: "",
        fotoUrl: "",
        alasanIdx: 0,
        catatanGagal: "",
        riwayat: riwayatKosong(),
      },
      {
        id: "t-4",
        hariOffset: 0,
        nama: "Kantor Bank Nagari Pusat",
        jamTiba: "15.30",
        porsi: 80,
        jenis: "Katering Acara",
        kurir: "rian.pratama@sajiola.id",
        alamatAmbil: "Jl. Dr. Sutomo No. 5, Padang",
        alamat: "Jl. Pemuda No. 21, Padang",
        lat: -0.9478,
        lng: 100.3586,
        catatan: "Hubungi resepsionis lobi utama",
        telepon: "0813-7722-5500",
        isi: [
          ["80", "Nasi kotak ayam lada hitam"],
          ["80", "Puding buah"],
          ["80", "Air mineral"],
        ],
        kemasan: "Kotak katering 30 × 20 × 15 cm · 4 dus besar",
        tahap: "ambil",
        zona: "Padang Barat",
        penerima: "",
        fotoUrl: "",
        alasanIdx: 0,
        catatanGagal: "",
        riwayat: riwayatKosong(),
      },
      {
        id: "t-5",
        hariOffset: 1,
        nama: "Klinik Bunda Padang",
        jamTiba: "08.30",
        porsi: 35,
        jenis: "Langganan",
        kurir: "rian.pratama@sajiola.id",
        alamatAmbil: "Jl. Dr. Sutomo No. 5, Padang",
        alamat: "Jl. Proklamasi No. 18, Padang",
        lat: -0.9502,
        lng: 100.363,
        catatan: "Langganan harian — serahkan ke meja depan",
        telepon: "0813-6611-2200",
        isi: [
          ["35", "Paket makan sehat"],
          ["35", "Buah potong"],
        ],
        kemasan: "Kotak katering 30 × 20 × 15 cm · 2 dus sedang",
        tahap: "ambil",
        zona: "Padang Selatan",
        penerima: "",
        fotoUrl: "",
        alasanIdx: 0,
        catatanGagal: "",
        riwayat: riwayatKosong(),
      },
      {
        id: "t-6",
        hariOffset: 1,
        nama: "RS Yos Sudarso",
        jamTiba: "12.00",
        porsi: 60,
        jenis: "Langganan",
        kurir: "rian.pratama@sajiola.id",
        alamatAmbil: "Jl. Dr. Sutomo No. 5, Padang",
        alamat: "Jl. Situjuh No. 1, Padang",
        lat: -0.9362,
        lng: 100.3548,
        catatan: "Lewat pintu samping bagian gizi",
        telepon: "0812-3344-9900",
        isi: [
          ["60", "Paket makan siang sehat"],
          ["60", "Air mineral"],
        ],
        kemasan: "Kotak katering 30 × 20 × 15 cm · 3 dus besar",
        tahap: "ambil",
        zona: "Padang Barat",
        penerima: "",
        fotoUrl: "",
        alasanIdx: 0,
        catatanGagal: "",
        riwayat: riwayatKosong(),
      },
      {
        id: "t-7",
        hariOffset: 2,
        nama: "Kantor Wali Kota Padang",
        jamTiba: "09.00",
        porsi: 90,
        jenis: "Katering Acara",
        kurir: "rian.pratama@sajiola.id",
        alamatAmbil: "Jl. Dr. Sutomo No. 5, Padang",
        alamat: "Jl. Bypass Km 11, Padang",
        lat: -0.8925,
        lng: 100.3885,
        catatan: "Turun di pos keamanan gedung barat",
        telepon: "0813-5566-1122",
        isi: [
          ["90", "Nasi rendang sehat"],
          ["90", "Buah potong"],
          ["90", "Air mineral"],
        ],
        kemasan: "Kotak katering 30 × 20 × 15 cm · 5 dus besar",
        tahap: "ambil",
        zona: "Kuranji",
        penerima: "",
        fotoUrl: "",
        alasanIdx: 0,
        catatanGagal: "",
        riwayat: riwayatKosong(),
      },
    ],
  };
}

export function statusTugas(tugas: TugasKurir): string {
  if (tugas.tahap === "gagal" && tugas.riwayat.gagal < tugas.porsi) {
    return "Terkirim sebagian";
  }
  const label: Record<TahapTugas, string> = {
    ambil: "Siap diambil",
    antar: "Sedang diantar",
    selesai: "Terkirim",
    gagal: "Gagal antar",
  };
  return label[tugas.tahap];
}

export function jamSekarang(): string {
  const sekarang = new Date();
  const jam = String(sekarang.getHours()).padStart(2, "0");
  const menit = String(sekarang.getMinutes()).padStart(2, "0");
  return `${jam}.${menit}`;
}

export function muatDataKurir(): DataKurir {
  const awal = buatDataAwal();
  if (typeof window === "undefined") return awal;
  try {
    const mentah = window.localStorage.getItem(STORAGE_KEY);
    if (!mentah) return awal;
    const parsed = JSON.parse(mentah) as Partial<DataKurir>;
    if (!parsed || typeof parsed !== "object") return awal;
    const usaha = { ...awal.usaha, ...(parsed.usaha ?? {}) };
    if (usaha.dapur === "Dapur utama") usaha.dapur = "Catering utama";
    return {
      usaha,
      kurir: { ...awal.kurir, ...(parsed.kurir ?? {}) },
      pengaturan: { ...awal.pengaturan, ...(parsed.pengaturan ?? {}) },
      tugasList: Array.isArray(parsed.tugasList)
        ? parsed.tugasList.map((item) => ({
            ...awal.tugasList[0],
            ...item,
            riwayat: { ...riwayatKosong(), ...(item.riwayat ?? {}) },
          }))
        : awal.tugasList,
    };
  } catch {
    return awal;
  }
}

export function simpanDataKurir(data: DataKurir): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
