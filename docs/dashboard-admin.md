# Dashboard Admin Sajiola

Dashboard **admin platform** untuk mengatur akun pemilik katering, paket &
harga langganan, dan pengaturan platform Sajiola. Ini berbeda dari dashboard
pemilik katering di `/dashboard` (yang dipakai satu usaha katering untuk
mengelola menu/pesanannya sendiri).

Branch: `feat/dashboard-admin` (belum di-merge ke `develop`; merge dilakukan
setelah review).

## Cara menjalankan

Prasyarat: Node.js 24 dan pnpm (sesuai `packageManager` di `package.json`).

```bash
pnpm install

# Terminal 1 — backend API (port 3001)
pnpm --filter @sajiola/api dev

# Terminal 2 — frontend web (port 3000)
pnpm --filter @sajiola/web dev
```

Buka <http://localhost:3000/admin>.

Halaman admin mengambil data dari API di `NEXT_PUBLIC_API_URL`
(default `http://localhost:3001`). Kalau API belum jalan, halaman menampilkan
pesan error beserta perintah untuk menjalankannya — tidak ada data palsu yang
ditampilkan diam-diam.

## Halaman admin

| Route | Isi |
| --- | --- |
| `/admin` | Ringkasan: jumlah pemilik per status, paket aktif, harga paket saat ini |
| `/admin/pemilik` | Daftar akun pemilik katering: cari, filter status, detail, setujui/tangguhkan/tolak/aktifkan, tambah akun |
| `/admin/paket` | Paket & harga langganan: tambah/ubah harga, aktif/nonaktif, hapus paket |
| `/admin/pengaturan` | Pengaturan platform: umum, layanan, pembayaran, akun & verifikasi, notifikasi admin |

### Mengubah harga langganan

1. Buka `/admin/paket`.
2. Klik **Ubah harga / paket** pada paket yang ingin diubah (atau
   **+ Tambah paket** untuk paket baru).
3. Isi **Harga langganan (Rp)** dengan angka saja, contoh `149000`
   (tampil sebagai Rp149.000), sesuaikan durasi/label periode/deskripsi/fitur.
4. Klik **Simpan paket**. Harga tersimpan di backend dan langsung tampil di
   halaman Paket dan Ringkasan.

## Endpoint API (`apps/api`, NestJS, port 3001)

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/health` | Cek API hidup |
| GET | `/admin/ringkasan` | Statistik pemilik per status + paket aktif |
| GET | `/admin/pemilik?q=&status=` | Daftar pemilik, cari + filter status |
| GET | `/admin/pemilik/:id` | Detail satu pemilik |
| POST | `/admin/pemilik` | Tambah akun pemilik (status awal mengikuti pengaturan persetujuan otomatis) |
| PATCH | `/admin/pemilik/:id/status` | Ubah status akun `{ status, catatanVerifikasi? }` |
| GET | `/admin/paket-langganan` | Daftar paket langganan |
| POST | `/admin/paket-langganan` | Tambah paket `{ nama, harga, durasiHari, periodeLabel, deskripsi, fitur[], aktif, urutan }` |
| PATCH | `/admin/paket-langganan/:id` | Ubah paket/harga (parsial boleh) |
| DELETE | `/admin/paket-langganan/:id` | Hapus paket |
| GET | `/admin/pengaturan` | Pengaturan platform |
| PATCH | `/admin/pengaturan` | Ubah pengaturan (parsial per bagian: `umum`, `layanan`, `pembayaran`, `akunVerifikasi`, `notifikasi`) |

Contoh mengubah harga paket Dasar menjadi Rp149.000:

```bash
curl -X PATCH http://localhost:3001/admin/paket-langganan/pkt-dasar \
  -H 'Content-Type: application/json' \
  -d '{"harga": 149000}'
```

## Alur status akun pemilik

```
menunggu ──setujui──▶ aktif ──tangguhkan──▶ ditangguhkan
   │                                            │  ▲
   └──tolak──▶ ditolak ──tinjau ulang──▶ menunggu │
                       ditangguhkan ──aktifkan───┘
                       ditangguhkan ──tolak──▶ ditolak
```

Transisi di luar alur ini ditolak API dengan pesan error yang jelas.
Kalau pengaturan **persetujuan pemilik baru otomatis** aktif, akun pemilik
baru langsung berstatus `aktif`; kalau nonaktif, masuk `menunggu`.

## Penyimpanan data

Data admin disimpan persisten di file JSON lokal `apps/api/data/admin.json`
(seed contoh disertakan: 6 pemilik katering contoh, 3 paket langganan
Dasar/Tumbuh/Pro, dan pengaturan awal). Lokasi file bisa diganti lewat env
`SAJIOLA_DATA_FILE`. Pilihan ini disengaja agar demo jalan tanpa layanan
eksternal/dependency tambahan.

## Keterbatasan (jujur)

- **Autentikasi admin belum ada.** Siapa pun yang bisa mengakses API/halaman
  `/admin` bisa mengubah data. Jangan ekspos ke internet publik sebelum
  login admin + otorisasi ditambahkan.
- Data seed adalah **contoh** (email `*.example.id`, rekening contoh) —
  ganti sebelum dipakai sungguhan.
- Penyimpanan file JSON tidak cocok untuk produksi multi-instance;
  untuk produksi pindahkan ke database (mis. PostgreSQL/MySQL) dengan ORM.
- Notifikasi email/WhatsApp admin baru berupa konfigurasi tersimpan;
  pengiriman pesannya belum terhubung ke penyedia mana pun.
- Harga paket yang diubah admin belum otomatis terhubung ke halaman
  publik/checkout pemilik; integrasi itu pekerjaan lanjutan.
