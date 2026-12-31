const iso = (tahun: number, bulan: number, hari: number) => {
  const d = new Date(tahun, bulan, hari, 12);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** Membaca jam yang diketik, misalnya 8, 830, 08.30, atau 8:30, menjadi "08:30". */
export function bacaJam(teks: string): string | null {
  const rapi = teks.trim();
  const cocok =
    /^(\d{1,2})[:. ](\d{2})$/.exec(rapi) ??
    /^(\d{1,2})(\d{2})$/.exec(rapi) ??
    /^(\d{1,2})$/.exec(rapi);
  if (!cocok) return null;
  const jam = Number(cocok[1]);
  const menit = Number(cocok[2] ?? 0);
  if (jam > 23 || menit > 59) return null;
  return `${String(jam).padStart(2, "0")}:${String(menit).padStart(2, "0")}`;
}

/** Senin sampai Minggu untuk semua pekan yang memuat bulan dari `tanggal`. */
export function kisiBulan(tanggal: string): string[] {
  const [tahun, bulan] = tanggal.split("-").map(Number);
  const geser = (new Date(tahun, bulan - 1, 1).getDay() + 6) % 7;
  const jumlahHari = new Date(tahun, bulan, 0).getDate();
  return Array.from({ length: Math.ceil((geser + jumlahHari) / 7) * 7 }, (_, i) =>
    iso(tahun, bulan - 1, i + 1 - geser),
  );
}

/** Tanggal yang sama di bulan lain. 31 Januari maju sebulan menjadi hari terakhir Februari. */
export function geserBulan(tanggal: string, geser: number): string {
  const [tahun, bulan, hari] = tanggal.split("-").map(Number);
  const terakhir = new Date(tahun, bulan + geser, 0).getDate();
  return iso(tahun, bulan - 1 + geser, Math.min(hari, terakhir));
}

/** Menahan tanggal di antara batas yang diizinkan. */
export function jepitTanggal(tanggal: string, min?: string, max?: string): string {
  if (min && tanggal < min) return min;
  if (max && tanggal > max) return max;
  return tanggal;
}
