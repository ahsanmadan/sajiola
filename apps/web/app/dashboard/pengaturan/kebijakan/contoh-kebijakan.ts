import type { IdKebijakan } from "../../../_usaha/aturan-usaha";

/**
 * Kerangka tulisan, bukan nasihat hukum. Bagian dalam kurung siku harus diganti
 * pemilik, dan selama masih ada kebijakannya tidak bisa ditampilkan.
 */
export const contohKebijakan: Record<IdKebijakan, string> = {
  pembatalan: `Permintaan pembatalan kami terima paling lambat [batas waktu, misalnya 2 hari] sebelum tanggal kirim, lewat [nomor atau email].

Setiap permintaan kami periksa dan jawab dalam [lama waktu]. Bila disetujui, dana kembali sebesar [jumlah atau persentase] lewat [cara pengembalian].

Bila pesanan salah atau rusak, kabari kami dalam [lama waktu] setelah diterima dan sertakan foto pesanannya.`,
  pengiriman: `Kami mengantar ke [wilayah] pada jam yang dipilih saat memesan. Ongkir mengikuti area yang dipilih, atau kami kabarkan setelah pesanan diperiksa.

Pastikan ada penerima di alamat tujuan. Bila kurir tidak bertemu penerima, [yang dilakukan toko].

Makanan sebaiknya dimakan dalam [lama waktu] setelah diterima.`,
  layanan: `Dengan memesan, Anda memberi data yang benar dan bersedia dihubungi soal pesanan.

Pesanan berlaku setelah kami terima. Harga mengikuti harga saat memesan. Pembayaran dilakukan lewat [cara pembayaran] paling lambat [batas waktu].

Beri tahu alergi atau pantangan saat memesan. Dapur kami juga mengolah [bahan yang sering memicu alergi].`,
  privasi: `Kami menyimpan nama, nomor telepon atau email, alamat kirim, dan catatan makanan yang Anda isi saat memesan. Data itu dipakai untuk memasak, mengantar, dan mengabari pesanan Anda.

Data dilihat oleh [siapa saja, misalnya admin, dapur, dan kurir] dan disimpan selama [lama waktu].

Untuk melihat, membetulkan, atau menghapus data Anda, hubungi [nomor atau email].`,
  hukum: `Toko ini dikelola oleh [nama usaha atau pemilik], beralamat di [alamat].

Izin usaha: [nomor izin bila ada].

Pertanyaan atau keluhan bisa dikirim ke [nomor atau email].`,
};
