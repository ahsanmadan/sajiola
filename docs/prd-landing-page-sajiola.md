# PRD — Landing Page Pemasaran Sajiola

**Status:** Draft untuk review internal
**Tanggal:** 23 November 2026
**Target:** Pemilik dan pengelola usaha katering di Indonesia
**Cakupan:** Satu halaman pemasaran publik; bukan aplikasi operasional

## Ringkasan

Sajiola sedang dikembangkan sebagai platform web untuk membantu usaha katering mengelola dua layanan: Langganan berbasis jatah porsi dan Katering Acara. Landing page menjelaskan konsep tersebut dengan jujur dan visual yang kuat, tanpa berpura-pura bahwa produk sudah tersedia atau memiliki pelanggan.

## Tujuan dan audiens

Tujuan utama adalah membantu pemilik/pengelola katering memahami siapa pengguna Sajiola, bagaimana Langganan berbeda dari Acara, dan bagaimana rancangan produk menghubungkan pesanan, kapasitas, dan pemenuhan.

Masalah operasional dan segmen di halaman ini masih hipotesis, belum hasil riset pengguna. Landing page tidak menawarkan jasa katering kepada konsumen akhir.

## Positioning dan pesan

Positioning usulan: platform pengelolaan katering yang dirancang untuk menghubungkan layanan Langganan dan Acara.

Headline saat ini: **“Satu platform. Dua layanan.”**

Subheadline menjelaskan bahwa Sajiola sedang dikembangkan untuk membantu usaha katering merencanakan layanan Langganan berbasis porsi dan Katering Acara.

Jangan mempublikasikan harga, testimoni, logo pelanggan, metrik, manfaat kuantitatif, kontak, SLA, status integrasi produksi, atau tanggal peluncuran tanpa bukti/persetujuan.

## Struktur halaman

1. Header dengan tautan anchor ke Layanan, Cara kerja, dan FAQ.
2. Hero dengan proposisi nilai, CTA internal “Jelajahi cara kerja”, tautan ke area preview, dan status pengembangan.
3. Penjelasan Langganan dan Katering Acara.
4. Empat tahap konsep: atur layanan, kelola pesanan, periksa kapasitas, siapkan pemenuhan.
5. Area preview antarmuka.
6. Status transparan: Xendit Sandbox menggunakan uang virtual, notifikasi mock/simulasi, produk belum tersedia untuk publik.
7. FAQ dan footer.

CTA saat ini hanya menuju bagian lain di halaman. Pendaftaran minat, demo, kontak tim, dan konversi lead belum tersedia/ditetapkan.

## Aset visual — ketentuan yang disetujui

- Slot foto atau visual yang belum memiliki aset memakai kotak berwarna abu-abu sesuai rasio/ukuran yang direncanakan.
- Kotak menampilkan label **“Aset belum tersedia”** serta keterangan aset yang diharapkan.
- Jangan mengganti aset kosong dengan foto stok, logo pelanggan, atau screenshot antarmuka rekaan.
- Preview produk yang kelak disediakan harus akurat dan diberi label **“Preview Konsep”** sampai status implementasinya terverifikasi.

## Visual dan interaksi

- Referensi Shopify POS dipakai untuk hierarki tipografi, layout lapang, dan motion interaktif ringan; identitas, copy, dan komposisi tidak disalin.
- Arah warna hijau daun masih provisional, bukan identitas brand final. Gunakan sans-serif sistem tanpa dependensi font eksternal.
- FAQ menggunakan disclosure native. Navigasi memakai anchor.
- Hormati `prefers-reduced-motion`, tampilkan fokus keyboard, dan sediakan skip link.
- Halaman responsif, mendukung skema warna sistem, serta tidak bergantung pada hover.

## Batas teknis dan konten

- Halaman pemasaran publik saja. Backend, autentikasi, signup, checkout, CRM, analytics pihak ketiga, dan integrasi produksi tidak termasuk.
- Xendit hanya Sandbox (uang virtual). Notifikasi masih memakai mock provider dan ledger simulasi.
- Jangan menyatakan semua alur konsep sudah diimplementasikan.

## Kriteria penerimaan

- Pengunjung dapat memahami bahwa Sajiola ditujukan untuk usaha katering dan merancang Langganan serta Katering Acara.
- CTA menuju anchor yang benar; tidak ada tombol yang menjanjikan signup atau demo.
- Setiap slot kosong abu-abu mempertahankan rasio media yang ditetapkan serta menampilkan label dan keterangan aset.
- Tidak ada testimoni, angka, logo, harga, atau klaim integrasi/hasil yang belum diverifikasi.
- FAQ dapat dioperasikan dengan keyboard menggunakan elemen disclosure semantik.
- Uji viewport 390 × 844 menghasilkan `documentElement.scrollWidth` dan `body.scrollWidth` sebesar 390 px; tidak ada elemen yang overflow horizontal.
- Typecheck dan build Next.js lulus.

## Metrik dan pertanyaan terbuka

Ukur pemahaman audiens terhadap siapa pengguna, dua layanan, status preview, dan tindakan yang tersedia. Target angka konversi/performa pemasaran TBD hingga ada baseline dan keputusan analytics.

Masih perlu divalidasi: brand/logo final, aset foto dan screenshot UI, target/aksi konversi, penggunaan analytics, hasil riset pengguna, serta persetujuan scope akademik dan publikasi.

## Referensi

- Shopify POS Indonesia: https://www.shopify.com/id-id/pos
- GoFood Merchant: https://gofoodmerchant.co.id/
- Square: https://squareup.com/us/en
- Konteks produk lengkap: vault Obsidian `Proyek 3A Katering/`.
