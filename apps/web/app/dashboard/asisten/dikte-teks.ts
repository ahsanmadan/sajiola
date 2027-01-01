/** Hasil dikte menyambung tulisan yang sudah ada, tidak menimpanya. */
export function sambungDikte(awal: string, ucapan: string) {
  const bersih = ucapan.replace(/\s+/g, " ").trim();
  if (!bersih) return awal;
  if (!awal.trim()) return bersih[0]!.toUpperCase() + bersih.slice(1);
  return /\s$/.test(awal) ? awal + bersih : `${awal} ${bersih}`;
}

/** `null` berarti tidak perlu dikabarkan, misalnya karena dihentikan sendiri. */
export function galatDikte(kode: string): string | null {
  switch (kode) {
    case "aborted":
      return null;
    case "not-allowed":
    case "service-not-allowed":
      return "Izin mikrofon belum diberikan. Nyalakan lewat ikon di sebelah alamat web, lalu coba lagi.";
    case "audio-capture":
      return "Mikrofon tidak ditemukan. Periksa sambungannya, lalu coba lagi.";
    case "no-speech":
      return "Belum ada suara yang terdengar. Coba lagi lebih dekat ke mikrofon.";
    case "network":
      return "Dikte butuh internet. Periksa koneksi, lalu coba lagi.";
    default:
      return "Dikte sedang tidak bisa dipakai. Ketik dulu pertanyaannya.";
  }
}
