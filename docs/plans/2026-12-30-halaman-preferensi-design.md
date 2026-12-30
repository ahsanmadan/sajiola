# Halaman dan Preferensi di Toko online

Status: disetujui pengguna 30 Des 2026 (pilihan B, "kerjakan semua"). Belum di-commit.

## Tujuan

Pemilik katering bisa menambah halaman selain beranda (Tentang kami, Cara pesan, Kontak, Tanya jawab, Kebijakan) dan mengatur akses, tutup sementara, serta tampilan tautan tokonya. Semua tanpa kode dan langsung terpakai di halaman toko.

Acuan perilaku: dua subhalaman Toko online di Shopify, hasil audit 30 Des 2026. Kode, tulisan, dan gambarnya tidak disalin.

## Keputusan

1. Halaman tambahan disusun dari templat dengan editor visual yang sama dengan beranda, bukan kotak teks.
2. Tema, pengumuman, dan kepala halaman tambahan selalu ikut beranda yang terbit.
3. Bagian Menu, Kategori, dan Layanan hanya ada di beranda, karena bekerja dengan daftar menu.
4. Halaman baru berupa draf. Tampil di toko setelah diterbitkan dari editor.
5. Preferensi: akses, tutup sementara, tautan yang dibagikan. Tidak ada B2B, crawler, hreflang, domain tepercaya.
6. Pratinjau tautan di aplikasi chat baru berlaku setelah ada server. Layar harus mengatakannya.

## Kontrak data (milik Agent Pelanggan)

| Berkas | Isi |
|---|---|
| `app/_pelanggan/halaman-lain.ts` | `muatHalamanLain`, `buatHalamanLain`, `ubahHalamanLain`, `duplikatHalamanLain`, `hapusHalamanLain`, `pulihkanHalamanLain`, `periksaAlamat`, `statusHalaman`, `templatHalaman`, `alamatHalaman` |
| `app/_usaha/preferensi-toko.ts` | `muatPreferensi`, `simpanPreferensi`, `sedangTutup`, `hariIni`, `batasPreferensi` |
| `app/_pelanggan/akses-toko.ts` | tidak berubah: privat dan sandi |

Editor halaman tambahan: `/dashboard/toko-online/atur?halaman={id}`. Alamat toko: `/usaha/{slug toko}/{slug halaman}`.

## Pembagian kerja

- **Agent Pelanggan:** kontrak, bagian baru (Tulisan, Tanya jawab, Kontak), rute halaman toko, tautan di kaki toko, tampilan toko tutup dan privat, editor, aset gambar, dokumen ini.
- **Agent Dashboard:** `dashboard/toko-online/halaman/`, `dashboard/toko-online/preferensi/`, submenu sidebar.

## Layar dashboard

Gerak memakai `gerak` di `toko-online/gaya.ts`: 0,4 detik, `cubic-bezier(0.2, 0.8, 0, 1)`. Semua gerak mati pada `prefers-reduced-motion`. Tombol memakai `pilTerang` dan `pilAbu`, tombol utama hitam `#1a1a1a`.

### Sidebar

- "Toko online" punya dua anak: Halaman dan Preferensi. Anak tampil saat berada di Toko online, seperti Basis pengetahuan di Agentik.
- Hanya satu baris yang bertanda aktif. Latar aktif bergeser antar baris dengan `layoutId` dari `motion/react`.
- Saat baris Toko online disorot atau difokus, muncul dua ikon: pensil (buka editor) dan mata (lihat toko, tab baru). Keduanya tautan dengan nama yang terbaca. Di layar sentuh tidak perlu tampil karena sudah ada di halamannya.

### Halaman (`/dashboard/toko-online/halaman`)

- Bilah atas sama dengan Toko online: ikon, judul "Halaman", tombol utama "Tambah halaman".
- Bila toko privat: bilah kuning "Toko masih privat. Pengunjung perlu kata sandi." dan tombol "Atur akses" ke Preferensi. Bila sedang tutup: kalimat serupa untuk tutup sementara.
- Satu bilah cari berbentuk kapsul: saringan Semua, Terlihat, Tersembunyi, Draf dengan penanda yang bergeser, kotak cari, dan pilihan urutan (terbaru diubah, judul).
- Tabel: centang, gambar templat kecil dan judul dengan alamat di bawahnya, status, waktu diubah. Baris menuju halaman rinciannya. Saat disorot atau difokus muncul aksi: Atur isi, Lihat (hanya bila Terlihat), Lainnya (Duplikat, Tampilkan atau Sembunyikan, Hapus).
- Status selalu berupa tulisan dan warna, bukan warna saja.
- Saat ada yang dicentang, kepala tabel berganti halus menjadi "n dipilih", Tampilkan, Sembunyikan, Hapus. Halaman berstatus Draf dilewati saat Tampilkan, dan kabarnya menyebut jumlahnya.
- Hapus memberi toast dengan Urungkan (`pulihkanHalamanLain`), tanpa dialog konfirmasi. Baris keluar dan masuk dengan gerak tinggi.
- Kosong: ilustrasi `halaman-kosong.webp`, kalimat, dan tombol "Tambah halaman". Tidak ketemu: beri tahu kata yang dicari dan tombol hapus saringan.
- "Tambah halaman" membuka Dialog berisi enam templat sebagai kartu: gambar, nama, satu kalimat. Memilih satu langsung membuat halaman lalu membuka editornya. Bila gagal, beri tahu sebabnya: sudah 20 halaman atau penyimpanan penuh.
- Ponsel: tabel menjadi daftar. Aksi baris lewat tombol Lainnya yang selalu tampak.

### Rincian halaman (`/dashboard/toko-online/halaman/[id]`)

- Bilah atas: tombol kembali, judul halaman, Duplikat, Lihat.
- Kiri: pratinjau hidup halaman itu memakai `Pratinjau` dengan tombol besar "Atur isi halaman" ke editor. Di bawahnya kartu "Tautan halaman": judul (60), alamat dengan awalan `/usaha/{slug}/`, keterangan (160) dengan penghitung.
- Kanan: Tampilan di toko (Terlihat, Tersembunyi, dan keterangan bila masih Draf), pratinjau kartu tautan di chat yang berubah saat mengetik, tombol Hapus.
- Alamat diperiksa dengan `periksaAlamat`. Pesannya muncul di bawah isian. Bila alamat halaman yang sudah terbit diganti, ingatkan bahwa tautan lama tidak lagi terbuka.
- Id tidak dikenal: penjelasan dan tombol kembali ke daftar.

### Preferensi (`/dashboard/toko-online/preferensi`)

Kolom tengah selebar kira-kira 800 px, tiap bagian berjudul di luar kartunya.

1. **Akses toko:** sakelar privat, kata sandi, pesan untuk pengunjung (200). Pakai `muatAkses`, `simpanAkses`, dan `pesanPrivat`. Kata sandi wajib bila privat.
2. **Tutup sementara:** sakelar, pesan (200), tanggal buka lagi. Jelaskan akibatnya: menu tetap terlihat, checkout ditahan, dan toko buka sendiri pada tanggal itu. Tanggal paling cepat besok.
3. **Tautan yang dibagikan:** gambar (`simpanGambar`), judul (70), keterangan (160), dan pratinjau kartu tautan di chat yang berubah langsung. Kosong berarti memakai nama toko. Beri keterangan jujur bahwa kartu di aplikasi chat baru berlaku setelah toko tersambung ke server.

### Bilah simpan

Dipakai Preferensi dan rincian halaman. Kapsul gelap turun dari atas dengan pegas ringan saat ada perubahan: "Perubahan belum disimpan", Buang, Simpan. Bila pemilik menekan kembali atau tautan sidebar sebelum menyimpan, bilah bergetar sekali dan mendapat fokus, dan halaman tidak berpindah. Pasang juga `beforeunload`. Setelah tersimpan, bilah menampilkan centang sebentar lalu naik.

## Aset (dibuat Agent Pelanggan)

`public/assets/toko-online/`: `halaman-kosong.webp`, `toko-tutup.webp`, `toko-privat.webp`, `templat-{id}.webp` untuk enam templat. Satu gaya: dapur dan rantang, hijau Sajiola, tanpa tulisan dan tanpa orang. Maskot tetap khusus Agentik.

## Pemeriksaan

Tes kontrak, `check-types`, `build`, lalu alur penuh di Chrome pada 390, 820, dan 1440 px: tambah halaman, isi, terbitkan, buka dari kaki toko, sembunyikan, hapus, urungkan, tutup toko, checkout tertahan, buka lagi.
