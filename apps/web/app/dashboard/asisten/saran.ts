// Saran pertanyaan di Beranda. Ikut keadaan usaha: yang baru mulai ditawari
// bantuan menyiapkan, yang sudah berjalan ditawari pertanyaan hari ini.
import type { LangkahAwal, Tugas } from "../components/langkah-beranda";

export interface KeadaanSaran {
  langkah: LangkahAwal;
  tugas: Tugas[];
  menu: { nama: string; deskripsi: string }[];
}

/** Dipakai selama data usaha belum dibaca. */
export const saranAwal = [
  "Bantu saya memulai",
  "Apa yang harus dimasak besok?",
  "Tulis deskripsi menu",
  "Tambahkan hari libur dapur",
  "Tulis promo untuk pelanggan",
];

export function susunSaran({ langkah, tugas, menu }: KeadaanSaran): string[] {
  const belum = new Set([...langkah.tersisa, ...langkah.ditutup]);
  // "laporan" baru ditawarkan setelah ada langganan atau pesanan acara.
  const berjalan = belum.has("laporan");
  const tanpaDeskripsi = menu.find((m) => !m.deskripsi.trim());
  const ada = (id: Tugas["id"]) => tugas.some((t) => t.id === id);
  const hasil = [
    !berjalan && langkah.selesai < langkah.semua ? "Bantu saya memulai" : "",
    ada("pesanan") ? "Pesanan mana yang belum dijawab?" : "",
    berjalan ? "Apa yang harus dimasak besok?" : "",
    ada("dicek") || ada("tandai") ? "Langganan mana yang perlu dicek?" : "",
    berjalan ? "Menu apa yang paling laku bulan ini?" : "",
    menu.length === 0 ? "Bantu buat menu pertama saya" : "",
    tanpaDeskripsi ? `Tulis deskripsi untuk ${tanpaDeskripsi.nama}` : "",
    belum.has("pengiriman") ? "Bantu tambahkan area kirim" : "",
    belum.has("kapasitas") ? "Atur kapasitas dapur per hari" : "",
    belum.has("kebijakan") ? "Tulis kebijakan pembatalan" : "",
    "Tambahkan hari libur dapur",
    "Tulis promo untuk pelanggan",
    "Beri ide menu untuk minggu depan",
  ];
  return hasil.filter(Boolean).slice(0, 5);
}
