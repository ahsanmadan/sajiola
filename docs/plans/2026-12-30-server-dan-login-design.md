# Rencana: server, login, dan pesanan lintas perangkat

Status: usulan, ditunda pengguna pada 30 Des 2026. Belum ada kode. Ditulis 30 Des 2026.

## Tujuan

Pelanggan memesan dari ponselnya, pemilik menerima atau menolak di laptopnya, dan pelanggan melihat hasilnya. Sekarang semua data hanya ada di satu browser.

## Yang dipakai

Mengikuti keputusan di vault: NestJS (`apps/api`), Better Auth, Drizzle, PostgreSQL.

- Paket baru di `apps/api`: `better-auth`, `@better-auth/drizzle-adapter`, `@thallesp/nestjs-better-auth`, `drizzle-orm`, `pg`, dan untuk pengembangan `drizzle-kit` serta `@types/pg`.
- Paket baru di `apps/web`: `better-auth` (klien login).
- PostgreSQL berjalan lokal lewat Docker Desktop. Docker sudah terpasang, tetapi sedang tidak menyala.

## Susunan

Browser hanya berbicara dengan Next.js. Next.js meneruskan `/api/auth/*` dan `/api/v1/*` ke NestJS di port 3001. Karena alamatnya satu, cookie login bekerja tanpa pengaturan lintas domain, termasuk saat ponsel membuka alamat laptop di Wi-Fi yang sama. Rute `/api/agentik/chat` tetap di Next.js.

## Data

| Tabel | Isi |
|---|---|
| Tabel Better Auth | Akun, sesi, dan sandi yang di-hash |
| `usaha` | Slug unik, nama, status, wilayah, status layanan, penghitung nomor pesanan |
| `keanggotaan` | Pengguna, usaha, peran, aktif atau tidak |
| `menu` | Milik satu usaha: nama, layanan, harga, minimal porsi, status, dan rincian lain sebagai JSON |
| `halaman_toko` | Susunan halaman terbitan dan draf sebagai JSON, serta privat dan sandi toko yang di-hash |
| `gambar` | Foto menu dan halaman, milik satu usaha, dengan batas ukuran dan jenis berkas |
| `profil_pelanggan` | Nama, nomor HP, dan alamat milik satu pengguna |
| `pesanan` | Isi `app/_usaha/pesanan.ts` ditambah pemilik data: usaha dan pelanggan |

Nama tabel mengikuti konsep ERD 27 Okt (USER_ACCOUNT, BUSINESS, BUSINESS_MEMBERSHIP, CATALOG_ITEM, SALES_ORDER). Baris pesanan dan kontak disimpan sebagai salinan JSON di dalam `pesanan`, bukan tabel terpisah. Ini penyederhanaan dari ERD dan perlu dicatat di laporan.

## Aturan keamanan

1. Setiap permintaan privat diperiksa di NestJS: sudah login, anggota aktif usaha itu, dan datanya memang milik usaha atau pelanggan itu. ID dari browser tidak dipercaya.
2. Data milik orang lain dijawab "tidak ditemukan", bukan "dilarang".
3. Browser hanya mengirim ID menu dan jumlah porsi. Nama, harga, dan minimal porsi diambil dari database.
4. Nomor pesanan dibuat di dalam transaksi supaya tidak kembar. Kunci unik dari checkout mencegah pesanan ganda saat tombol ditekan dua kali.
5. Keputusan pemilik hanya mengubah pesanan yang masih "Menunggu konfirmasi", jadi dua tab tidak bisa saling menimpa.
6. Sandi toko privat diperiksa di server. Isi toko tidak dikirim sebelum sandinya benar.
7. Percobaan login dibatasi. Rahasia disimpan di `.env` yang tidak masuk Git, dan `.env.example` hanya berisi nama variabelnya.

## Tahap

Setiap tahap punya branch dan PR sendiri, dan aplikasi tetap bisa dipakai di antara tahap.

### Tahap 1: database dan login

- Docker Compose untuk PostgreSQL, tabel awal, daftar, masuk, dan keluar.
- Pendaftar usaha menjadi pemilik usaha barunya. Dashboard hanya terbuka untuk pemilik.
- Akun contoh untuk demo dibuat lewat perintah seed, dengan sandi dari `.env`.
- Selesai bila: pengguna lain tidak bisa membuka dashboard usaha yang bukan miliknya.

### Tahap 2: menu dan toko di server

- Menu, pengaturan, halaman toko, sandi toko, dan foto pindah dari browser ke server.
- Pemilik bisa mengunggah data yang sudah ada di browsernya satu kali. Data di browser tidak dihapus.
- Selesai bila: perubahan di laptop terlihat di ponsel.

### Tahap 3: pesanan di server

- Checkout meminta login, lalu membuat pesanan di server. Profil dan alamat ikut pindah.
- Dashboard dan Akun saya memeriksa pesanan baru setiap 10 detik.
- Selesai bila: alur ponsel ke laptop dan kembali ke ponsel berjalan utuh.

## Tes wajib

- Pemilik A tidak bisa membaca atau mengubah pesanan, menu, dan halaman usaha B.
- Pelanggan A tidak bisa membaca pesanan pelanggan B.
- Harga yang diubah di browser tidak berpengaruh.
- Dua pesanan bersamaan mendapat nomor berbeda, dan kiriman ganda hanya membuat satu pesanan.
- Dua keputusan bersamaan hanya menyimpan satu.
- Tes memakai PostgreSQL sungguhan, juga di CI.

## Pembagian kerja

| Bagian | Pelaksana |
|---|---|
| NestJS, database, login, keamanan, halaman pelanggan | Agent Pelanggan |
| Gerbang login dashboard, Menu, Pengaturan, editor, dan Pesanan memakai API | Agent Dashboard, diarahkan Agent Pelanggan |
| Perubahan mekanis dan skrip uji | Haiku, diperiksa Agent Pelanggan |

## Tidak dikerjakan sekarang

- Pembayaran Midtrans, tenggat DP, kapasitas dapur, langganan berbasis jatah, dan portal kurir di server.
- Masuk dengan Google, Apple, Facebook, WhatsApp, atau sidik jari. Tombol yang belum berfungsi di `/masuk` disembunyikan.
- Verifikasi email dan lupa sandi, karena belum ada layanan pengirim email.
- Hosting publik.

## Risiko

- Waktu: UAS berlangsung 28 Des 2026 sampai 3 Jan 2027. Versi di `develop` sekarang tetap menjadi cadangan demo.
- Perubahan dari simpanan browser ke server menyentuh banyak halaman di area pelanggan dan dashboard.
- Better Auth berformat ESM, sedangkan `apps/api` perlu dicek cocok dengannya. Ini diuji paling awal di tahap 1.
- `/api/agentik/chat` perlu diperiksa dan dibatasi untuk pemilik sebelum aplikasi dibuka dari perangkat lain.

## Belum diketahui

- Tanggal dan jam presentasi: TBD.
- Demo cukup di Wi-Fi yang sama atau harus lewat alamat internet: TBD.
