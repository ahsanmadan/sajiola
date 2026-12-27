# Sajiola

Sajiola adalah platform web yang dirancang untuk membantu usaha katering mengelola layanan langganan dan katering acara. Aplikasi ini ditujukan bagi pemilik usaha, pelanggan, dan kurir agar pengelolaan menu serta alur pesanan lebih terarah.

> **Status proyek:** Dalam pengembangan untuk kebutuhan akademik Kelompok 2. Sebagian fitur masih berupa prototipe dan menggunakan data lokal; aplikasi belum siap digunakan untuk transaksi nyata.

## Anggota Kelompok

| Nama | NIM | Peran |
| --- | --- | --- |
| Ardiman | 2411083003 | Project Manager, System Analyst |
| Ahsan Ramadan | 2411081002 | Lead Programmer, Front-end Developer, Back-end Developer |
| Fikri Syahputra | 2411082005 | Quality Assurance, Dokumentasi |

## Fitur Utama

- **Dashboard usaha** — merangkum akses ke menu, pesanan, pelanggan, laporan, dan pengaturan katering.
- **Menu dan porsi** — membantu pemilik mengatur katalog menu, kategori, harga, dan ketersediaan porsi.
- **Pesanan katering** — menyediakan tampilan daftar pesanan dan pembuatan draf pesanan acara.
- **Login dan onboarding** — menyediakan alur masuk serta penyiapan awal akun.
- **Halaman pelanggan dan kurir** — katalog, akun, dan pengantaran tersedia pada branch yang sudah mengintegrasikan fitur tersebut.

> Fitur yang tersedia dapat berbeda antar-branch. Periksa branch yang digunakan sebelum menjalankan aplikasi.

## Teknologi yang Digunakan

- **Frontend:** Next.js, React, TypeScript, dan Tailwind CSS.
- **Komponen dan animasi:** Animate UI, Base UI, Motion, Hugeicons, dan Phosphor Icons.
- **Pengelolaan proyek:** pnpm workspace dan Turborepo.
- **Backend dan database:** belum tersedia sebagai integrasi produksi; sebagian alur menggunakan data contoh atau penyimpanan lokal browser.

## Tampilan Aplikasi

Screenshot halaman utama dan dashboard akan ditambahkan setelah tersedia di folder `docs/`.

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
