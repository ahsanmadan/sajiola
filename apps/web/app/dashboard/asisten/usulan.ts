// Isi kartu usulan asisten. Semua nilainya teks supaya bisa langsung diubah di
// kartu, lalu diperiksa dengan aturan yang sama sebelum tampil dan sebelum disimpan.
import {
  batasAturan,
  emailSah,
  jenisKebijakan,
  teleponSah,
  type AturanUsaha,
} from "../../_usaha/aturan-usaha";
import { tanggalIso } from "../../_usaha/langganan";
import type { NamaSiapkan } from "./alat";

export type IsiUsulan = Record<string, string>;

export interface Bidang {
  kunci: string;
  label: string;
  jenis: "teks" | "panjang" | "rupiah" | "angka" | "tanggal" | "pilihan";
  maks?: number;
  wajib?: boolean;
  pilihan?: readonly { value: string; label: string }[];
}

const sama = (nilai: string) => ({ value: nilai, label: nilai });
export const kategoriFakta = [
  { value: "usaha", label: "Tentang usaha" },
  { value: "menu", label: "Menu dan bahan" },
  { value: "pengiriman", label: "Pengiriman" },
  { value: "acara", label: "Pesanan acara" },
  { value: "kebijakan", label: "Kebijakan" },
] as const;

interface Rupa {
  judul: string;
  /** Setelah disimpan, misalnya "Nasi Ayam Bakar tersimpan". */
  nama: (isi: IsiUsulan) => string;
  href: string;
  bidang: Bidang[];
}

const labelKebijakan = (id: string | undefined) =>
  jenisKebijakan.find((k) => k.id === id)?.label ?? "";

export const usulan: Record<NamaSiapkan, Rupa> = {
  siapkan_menu: {
    judul: "Menu baru",
    nama: (i) => i.nama!,
    href: "/dashboard/menu",
    bidang: [
      { kunci: "nama", label: "Nama", jenis: "teks", maks: 120, wajib: true },
      { kunci: "harga", label: "Harga", jenis: "rupiah", wajib: true },
      { kunci: "porsi", label: "Satuan jual", jenis: "teks", maks: 120, wajib: true },
      {
        kunci: "layanan",
        label: "Layanan",
        jenis: "pilihan",
        pilihan: ["Langganan", "Acara", "Keduanya"].map(sama),
      },
      { kunci: "status", label: "Status", jenis: "pilihan", pilihan: ["Draf", "Aktif"].map(sama) },
      { kunci: "deskripsi", label: "Deskripsi", jenis: "panjang", maks: 1200 },
    ],
  },
  siapkan_deskripsi: {
    judul: "Deskripsi menu",
    nama: () => "Deskripsi",
    href: "/dashboard/menu",
    bidang: [{ kunci: "deskripsi", label: "Deskripsi", jenis: "panjang", maks: 1200, wajib: true }],
  },
  siapkan_fakta: {
    judul: "Fakta toko",
    nama: (i) => i.judul!,
    href: "/dashboard/agentik/basis-pengetahuan",
    bidang: [
      { kunci: "judul", label: "Judul", jenis: "teks", maks: 120, wajib: true },
      { kunci: "kategori", label: "Kategori", jenis: "pilihan", pilihan: kategoriFakta },
      { kunci: "isi", label: "Isi", jenis: "panjang", maks: 2000, wajib: true },
    ],
  },
  siapkan_area: {
    judul: "Area kirim",
    nama: (i) => i.nama!,
    href: "/dashboard/pengaturan/pengiriman",
    bidang: [
      { kunci: "nama", label: "Nama area", jenis: "teks", maks: batasAturan.nama, wajib: true },
      { kunci: "cakupan", label: "Cakupan", jenis: "teks", maks: batasAturan.cakupan },
      { kunci: "tarif", label: "Ongkir", jenis: "rupiah" },
    ],
  },
  siapkan_libur: {
    judul: "Hari libur dapur",
    nama: (i) => i.nama || "Hari libur",
    href: "/dashboard/pengaturan/lokasi",
    bidang: [
      { kunci: "tanggal", label: "Tanggal", jenis: "tanggal", wajib: true },
      { kunci: "nama", label: "Nama libur", jenis: "teks", maks: batasAturan.nama },
    ],
  },
  siapkan_kebijakan: {
    judul: "Naskah kebijakan",
    nama: (i) => `Kebijakan ${labelKebijakan(i.kebijakan).toLocaleLowerCase("id")}`,
    href: "/dashboard/pengaturan/kebijakan",
    bidang: [
      {
        kunci: "kebijakan",
        label: "Kebijakan",
        jenis: "pilihan",
        pilihan: jenisKebijakan.map((k) => ({ value: k.id, label: k.label })),
      },
      { kunci: "isi", label: "Naskah", jenis: "panjang", maks: batasAturan.kebijakan, wajib: true },
    ],
  },
  siapkan_profil: {
    judul: "Isian usaha",
    nama: () => "Isian usaha",
    href: "/dashboard/pengaturan",
    bidang: [
      { kunci: "email", label: "Email", jenis: "teks", maks: batasAturan.email },
      { kunci: "telepon", label: "Telepon", jenis: "teks", maks: batasAturan.telepon },
      { kunci: "alamat", label: "Alamat", jenis: "panjang", maks: batasAturan.alamat },
      { kunci: "slogan", label: "Slogan", jenis: "teks", maks: batasAturan.slogan },
      { kunci: "kapasitas", label: "Kapasitas per hari", jenis: "angka" },
    ],
  },
};

const bawaan: Partial<Record<NamaSiapkan, IsiUsulan>> = {
  siapkan_menu: { porsi: "1 porsi", layanan: "Keduanya", status: "Draf" },
  siapkan_fakta: { kategori: "usaha" },
};

/** Masukan model menjadi isian kartu. Yang tidak dikenal dibuang. */
export function rapikanUsulan(jenis: NamaSiapkan, masukan: unknown): IsiUsulan {
  const d =
    typeof masukan === "object" && masukan !== null ? (masukan as Record<string, unknown>) : {};
  const isi: IsiUsulan = {};
  for (const { kunci, jenis: rupa, pilihan, maks } of usulan[jenis].bidang) {
    const nilai = d[kunci];
    let teks =
      typeof nilai === "string" ? nilai.trim() : typeof nilai === "number" ? String(nilai) : "";
    if (rupa === "rupiah" || rupa === "angka") {
      // 25000.0 dari model tetap 25000, bukan 250000.
      teks = typeof nilai === "number" ? String(Math.round(nilai)) : teks.replace(/\D/g, "");
    }
    if (pilihan && !pilihan.some((p) => p.value === teks)) teks = "";
    isi[kunci] = (maks ? teks.slice(0, maks) : teks) || bawaan[jenis]?.[kunci] || "";
  }
  if (jenis === "siapkan_deskripsi") isi.menuId = typeof d.menuId === "string" ? d.menuId : "";
  return isi;
}

/** Isian usaha hanya menampilkan yang diusulkan, supaya sisanya tidak ikut terhapus. */
export const bidangTampil = (jenis: NamaSiapkan, awal: IsiUsulan): Bidang[] =>
  jenis === "siapkan_profil"
    ? usulan[jenis].bidang.filter((b) => awal[b.kunci])
    : usulan[jenis].bidang;

export interface KonteksUsulan {
  menu: { id: string; nama: string }[];
  judulFakta: string[];
  aturan: Pick<AturanUsaha, "pengiriman" | "libur">;
  kini: Date;
}

const FAKTA_MAKSIMAL = 50;
const kembar = (a: string, b: string) =>
  a.trim().toLocaleLowerCase("id") === b.trim().toLocaleLowerCase("id");

/** Kesalahan per isian. Kosong berarti boleh disimpan. */
export function periksaUsulan(
  jenis: NamaSiapkan,
  isi: IsiUsulan,
  k: KonteksUsulan,
): Record<string, string> {
  const galat: Record<string, string> = {};
  const salah = (kunci: string, pesan: string) => (galat[kunci] ??= pesan);
  const bidang = bidangTampil(jenis, isi);
  for (const b of bidang) {
    const nilai = isi[b.kunci]?.trim() ?? "";
    if (b.wajib && !nilai) salah(b.kunci, `${b.label} belum diisi.`);
    if (b.maks && nilai.length > b.maks) salah(b.kunci, `Paling panjang ${b.maks} huruf.`);
    if ((b.jenis === "rupiah" || b.jenis === "angka") && nilai && !/^\d{1,12}$/.test(nilai)) {
      salah(b.kunci, "Pakai angka saja.");
    }
  }
  switch (jenis) {
    case "siapkan_menu":
      if (Number(isi.harga) < 1) salah("harga", "Harga harus lebih dari nol.");
      if (k.menu.some((m) => kembar(m.nama, isi.nama!))) {
        salah("nama", "Menu dengan nama ini sudah ada.");
      }
      break;
    case "siapkan_deskripsi":
      if (!k.menu.some((m) => m.id === isi.menuId)) {
        salah("deskripsi", "Menunya tidak ditemukan. Ambil id dari daftar menu.");
      }
      break;
    case "siapkan_fakta":
      if (k.judulFakta.length >= FAKTA_MAKSIMAL) {
        salah("judul", `Fakta toko sudah ${FAKTA_MAKSIMAL}. Hapus yang tidak dipakai dulu.`);
      }
      if (k.judulFakta.some((j) => kembar(j, isi.judul!))) {
        salah("judul", "Fakta dengan judul ini sudah ada.");
      }
      break;
    case "siapkan_area":
      if (Number(isi.tarif) > batasAturan.ongkir) salah("tarif", "Ongkirnya terlalu besar.");
      if (k.aturan.pengiriman.area.length >= batasAturan.area) {
        salah("nama", `Area kirim sudah ${batasAturan.area}.`);
      }
      if (k.aturan.pengiriman.area.some((a) => kembar(a.nama, isi.nama!))) {
        salah("nama", "Area dengan nama ini sudah ada.");
      }
      break;
    case "siapkan_libur": {
      const t = isi.tanggal!;
      const ada =
        /^\d{4}-\d\d-\d\d$/.test(t) &&
        !Number.isNaN(Date.parse(t)) &&
        new Date(Date.parse(t)).toISOString().startsWith(t);
      if (!ada) salah("tanggal", "Pilih tanggalnya.");
      else if (t < tanggalIso(k.kini)) salah("tanggal", "Tanggalnya sudah lewat.");
      else if (k.aturan.libur.some((l) => l.tanggal === t)) {
        salah("tanggal", "Tanggal ini sudah libur.");
      }
      break;
    }
    case "siapkan_kebijakan":
      if (!labelKebijakan(isi.kebijakan)) salah("kebijakan", "Pilih kebijakannya.");
      break;
    case "siapkan_profil": {
      if (bidang.length === 0) salah("email", "Belum ada yang diisi.");
      if (isi.email && !emailSah(isi.email)) salah("email", "Tulis seperti nama@contoh.com.");
      if (isi.telepon && !teleponSah(isi.telepon)) {
        salah("telepon", "Isi 8 sampai 24 angka.");
      }
      const porsi = Number(isi.kapasitas);
      if (isi.kapasitas && (porsi < 1 || porsi > batasAturan.kapasitas)) {
        salah("kapasitas", `Isi 1 sampai ${batasAturan.kapasitas} porsi.`);
      }
      break;
    }
  }
  return galat;
}
