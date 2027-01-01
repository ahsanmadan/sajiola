<a href="#tentang-sajiola">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/kartu-gelap.svg">
    <img src="docs/readme/kartu-terang.svg" width="100%" alt="Sajiola, platform katering untuk langganan dan katering acara. Dalam pengembangan. Tim Ardiman 2411083003, Ahsan Ramadan 2411081002, dan Fikri Syahputra 2411082005.">
  </picture>
</a>

<p><a href="#cara-menjalankan"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tombol-jalankan-gelap.svg"><img src="docs/readme/tombol-jalankan-terang.svg" width="49.9%" alt="Cara menjalankan"></picture></a><a href="docs/development-workflow.md"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/readme/tombol-kolaborasi-gelap.svg"><img src="docs/readme/tombol-kolaborasi-terang.svg" width="49.9%" alt="Alur kolaborasi"></picture></a></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/alur-gelap.svg">
  <img src="docs/readme/alur-terang.svg" width="100%" alt="Alur pesanan Sajiola: katalog, pesanan, dapur, kurir, selesai">
</picture>

## Tentang Sajiola

Sajiola adalah platform web yang dirancang untuk membantu usaha katering mengelola layanan langganan dan katering acara. Aplikasi ini ditujukan bagi pemilik usaha, pelanggan, dan kurir agar pengelolaan menu serta alur pesanan lebih terarah.

> **Status proyek:** Dalam pengembangan untuk kebutuhan akademik Kelompok 2. Sebagian fitur masih berupa prototipe dan menggunakan data lokal. Aplikasi belum siap digunakan untuk transaksi nyata.

## Peran dan Fitur

| Peran | Fitur yang tersedia |
| --- | --- |
| Pemilik usaha | Dashboard usaha, katalog menu dan porsi, daftar serta draf pesanan, dan pengaturan operasional |
| Pelanggan | Toko online, katalog menu, keranjang, akun, dan alamat |
| Kurir | Jadwal, pengantaran, peta, riwayat, dan profil |
| Akses awal | Login dan onboarding |

> Fitur yang tersedia dapat berbeda antar-branch. Periksa branch yang digunakan sebelum menjalankan aplikasi.

## Anggota Kelompok

| Nama | NIM | Peran |
| --- | --- | --- |
| Ardiman | 2411083003 | Project Manager, System Analyst |
| Ahsan Ramadan | 2411081002 | Lead Programmer, Front-end Developer, Back-end Developer |
| Fikri Syahputra | 2411082005 | Quality Assurance, Dokumentasi |

## Teknologi yang Digunakan

- **Frontend:** Next.js, React, TypeScript, dan Tailwind CSS.
- **Komponen dan animasi:** Base UI, Animate UI, Motion, Hugeicons, dan Phosphor Icons.
- **Backend:** NestJS (kerangka awal; belum terhubung ke database produksi).
- **Pengelolaan proyek:** pnpm workspace, Turborepo, dan GitHub Actions.
- **Data:** sebagian alur masih memakai data contoh atau penyimpanan lokal browser.

## Cara Menjalankan

### Prasyarat

- Node.js 24, sesuai konfigurasi CI proyek.
- pnpm 12.21.0, sesuai `packageManager` pada `package.json`.
- Git.

### Instalasi

1. Clone repository dan masuk ke folder proyek:

   ```bash
   git clone https://github.com/ahsanmadan/sajiola.git
   cd sajiola
   ```

2. Pilih branch yang ingin dijalankan, misalnya branch integrasi:

   ```bash
   git switch develop
   ```

3. Instal dependency:

   ```bash
   pnpm install --frozen-lockfile
   ```

4. Jalankan aplikasi web:

   ```bash
   pnpm --filter @sajiola/web dev
   ```

5. Buka [http://localhost:3000](http://localhost:3000) di browser.

### Pemeriksaan

Jalankan pemeriksaan tipe dan build dari root proyek:

```bash
pnpm check-types
pnpm build
```

## Alur Kolaborasi

`develop` digunakan untuk integrasi pekerjaan tim, sedangkan `main` digunakan untuk rilis. Buat branch terpisah untuk setiap fitur atau perbaikan, lalu ajukan pull request ke `develop`. Panduan lengkap tersedia di [`docs/development-workflow.md`](docs/development-workflow.md).

## Lisensi

Repository ini merupakan proyek akademik dan belum menyertakan lisensi penggunaan ulang.
