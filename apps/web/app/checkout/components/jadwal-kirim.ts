// Contoh pilihan jam. Jam kirim yang sebenarnya diatur tiap usaha.
export const opsiJamKirim = ["08:00", "09:30", "11:30", "14:00", "17:00"];

/**
 * Pesan kesalahan jadwal kirim, atau `null` bila waktunya masih di depan.
 * shortcut: memakai jam perangkat pelanggan, ganti dengan zona waktu dan batas
 * pemesanan usaha saat server tersedia.
 */
export function periksaJadwal(
  tanggal: string,
  jam: string,
  kini: Date,
): string | null {
  const waktu = new Date(`${tanggal}T${jam}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || Number.isNaN(waktu.getTime())) {
    return "Pilih tanggal kirim.";
  }
  if (waktu.getTime() > kini.getTime()) return null;
  return waktu.toDateString() === kini.toDateString()
    ? "Jam kirim itu sudah lewat. Pilih jam lain atau tanggal berikutnya."
    : "Tanggal itu sudah lewat. Pilih hari ini atau sesudahnya.";
}
