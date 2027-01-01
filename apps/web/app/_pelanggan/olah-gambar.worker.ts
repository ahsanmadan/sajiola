// Mengecilkan gambar di latar belakang, supaya halaman tetap lancar selama mengunggah.
export interface PesananGambar {
  id: number;
  berkas: Blob;
  sisi: number;
}
export interface HasilGambar {
  hasil: Blob;
  lebar: number;
  tinggi: number;
}

self.addEventListener("message", async ({ data }: MessageEvent<PesananGambar>) => {
  const { id, berkas, sisi } = data;
  try {
    const gambar = await createImageBitmap(berkas);
    const skala = Math.min(1, sisi / Math.max(gambar.width, gambar.height));
    const lebar = Math.max(1, Math.round(gambar.width * skala));
    const tinggi = Math.max(1, Math.round(gambar.height * skala));
    const kanvas = new OffscreenCanvas(lebar, tinggi);
    kanvas.getContext("2d")!.drawImage(gambar, 0, 0, lebar, tinggi);
    gambar.close();
    const hasil = await kanvas.convertToBlob({ type: "image/webp", quality: 0.82 });
    self.postMessage({ id, isi: { hasil, lebar, tinggi } satisfies HasilGambar });
  } catch {
    // Halaman mencobanya sendiri, lalu melaporkan galatnya bila memang rusak.
    self.postMessage({ id });
  }
});
