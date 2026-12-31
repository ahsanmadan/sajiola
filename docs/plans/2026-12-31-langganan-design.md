# Rancangan halaman Langganan

Disetujui pengguna pada 31 Desember 2026. Tahap 1 mengerjakan sisi dashboard. Tahap 2 menyambungkan Akun saya milik pelanggan ke data yang sama. Pembayaran, kurir, kapasitas bersama, dan server menyusul.

## Tujuan

Halaman ini menjawab tiga pertanyaan pemilik setiap hari: masak berapa, kirim ke siapa, dan siapa yang jatahnya hampir habis. Karena itu tampilan pertamanya jadwal harian, bukan daftar pelanggan.

## Aturan

Dari spesifikasi modul:

- Satu jatah sama dengan satu porsi dan tidak kedaluwarsa.
- Jatah berkurang hanya setelah porsi terkirim. Gagal kirim karena usaha tidak mengurangi jatah.
- Jatah hangus karena pelanggan hanya bila pemilik memutuskannya.
- Jeda dan lanjut bebas. Jadwal yang sudah terkunci tetap dikirim.
- Lewati tanggal, jeda, dan berhenti adalah tiga tindakan berbeda. Riwayat tidak dihapus.

Usulan yang disetujui pengguna:

- Batas perubahan awalnya pukul 18.00 sehari sebelum kirim dan bisa diganti pemilik.
- Menu mengikuti paket. Pemilik bisa menggantinya per tanggal untuk semua pelanggan paket itu.

## Data

Semua aturan ada di `app/_usaha/langganan.ts` dengan tes `langganan.test.mjs`. Layar tidak menghitung jatah, status, atau kunci sendiri. Setiap tindakan mengembalikan `{ galat }`, dan teks galatnya langsung ditampilkan.

Langganan masuk lewat dua jalan:

1. Pesanan berlayanan "Langganan" yang diterima. `tarikDariPesanan` dipanggil saat halaman Langganan dibuka dan saat `storage` berubah. Hasilnya berstatus "Perlu jadwal" sampai pemilik memilih hari kirim.
2. Tombol Tambah langganan, untuk pelanggan dari WhatsApp atau telepon.

Paket berlayanan "Keduanya" tidak ditarik, karena belum jelas dipakai untuk langganan atau acara.

## Layar

Ukuran, kepala halaman, tombol, isian, dan daftar kosong mengikuti `design-dashboard.md`. Patokannya halaman Tambah menu.

### 1. `/dashboard/langganan`

Kepala: ikon dan judul Langganan, tombol "Tambah langganan". Di bawahnya tiga tab seperti tab di Pesanan: Harian, Semua langganan, Perlu dicek (dengan jumlahnya). Tab tersimpan di alamat sebagai `?tampil=semua` atau `?tampil=dicek`, sehingga tombol kembali browser bekerja.

**Harian** (pertama kali terbuka pada hari ini)

- Baris tanggal: tombol sebelumnya dan berikutnya, nama hari dan tanggal, pilihan cepat Hari ini dan Besok. Tanggal tersimpan di `?tanggal=`. Di kanan ada keterangan "Terkunci" atau "Bisa diubah sampai {hari}, {jam}" yang membuka dialog Batas perubahan (`aturBatas`).
- Ringkasan angka: porsi dimasak, alamat, dilewati, dijeda. Pola tampilannya seperti ringkasan di Kategori dan Inventaris.
- Dapur: satu baris per menu dengan jumlah porsi. Pantangan ada di bawahnya beserta porsinya. Tombol "Ganti menu" (`gantiMenu`, pilihannya dari katalog menu) hanya muncul selama tanggal belum terkunci. Tombol "Cetak" memakai `window.print()`. Yang tercetak hanya tanggal, dapur, dan daftar kirim, tanpa sidebar dan tombol.
- Kirim: dikelompokkan per jam. Tiap baris berisi nama, alamat singkat, porsi, sisa jatah, dan pantangan. Tindakannya "Terkirim" dan "Gagal". Kepala tiap kelompok punya "Tandai semua terkirim" untuk baris yang belum ditandai. Setelah berhasil, toast menawarkan Urungkan (`batalkanTanda`). Baris yang sudah ditandai menampilkan statusnya dan bisa diurungkan. Tindakan baru bisa dipakai mulai hari kirim.
- Dialog Gagal: alasan wajib diisi. Pilihan jatah: "Jatah tetap ada" (awal) atau "Jatah dianggap terpakai, karena pelanggan".
- Tanggal tanpa kiriman menampilkan satu kalimat biasa. `DaftarKosong` hanya dipakai bila belum ada langganan sama sekali: gambar `sajiola-empty-langganan.svg`, judul "Belum ada langganan", keterangan "Pesanan langganan yang Anda terima akan muncul di sini.", tombol "Tambah langganan".

**Semua langganan**

Cari nama, paket, atau nomor. Saringan status: Semua, Perlu jadwal, Aktif, Dijeda, Selesai, Berhenti. Kolom: Pelanggan, Paket, Status, Hari kirim, Sisa jatah (angka dan batang), Kiriman berikutnya. Baris membuka rincian. Di ponsel kolom yang tidak penting pindah ke bawah nama, tanpa menggulir ke samping.

**Perlu dicek**

Isinya dari `perluDicek`. Satu baris satu masalah dengan satu tombol: "Atur jadwal" (perlu jadwal), "Tandai" (satu baris per tanggal yang kirimannya belum ditandai, membuka tanggal itu di tab Harian), "Tambah porsi" (hampir habis). Bila kosong: "Tidak ada yang perlu dicek."

### 2. `/dashboard/langganan/{id}`

- Kepala berupa jejak halaman dengan nama pelanggan sebagai `h1`, label status, dan tombol Jeda atau Lanjutkan. Menu "..." berisi Tambah porsi dan Akhiri langganan.
- Jatah: "{sisa} dari {total} porsi tersisa", batang yang panjangnya sama dengan sisa jatah, dan perkiraan tanggal habis (`perkiraanHabis`).
- Kalender satu bulan. Tiap tanggal menampilkan porsi dan keadaannya: terkirim, gagal, belum ditandai (sudah lewat), terkunci, akan dikirim, dilewati, dijeda. Keadaan tidak boleh dibedakan dengan warna saja. Tanggal yang masih terbuka bisa dipilih untuk Lewati, Ubah porsi, atau Kembalikan ke jadwal biasa (`aturTanggal`). Setiap tanggal bisa dicapai dengan keyboard.
- Jadwal rutin: hari, porsi per kirim, jam, tombol "Ubah jadwal" (`aturJadwal`). Untuk status "Perlu jadwal", formulirnya langsung terbuka dan ada tanggal mulai. Jam awalnya dari `jam`, porsinya 1.
- Data kirim dan pantangan bisa diubah (`ubahData`). Bila berasal dari pesanan, tampil "Dari pesanan #{nomor}".
- Akhiri langganan memakai dialog dengan alasan wajib. Dialognya menyebut bahwa kiriman terkunci tetap dikirim dan sisa jatah tidak bisa dipakai lagi.

### 3. `/dashboard/langganan/baru`

Susunan seperti Tambah pelanggan. Isinya: pelanggan (pilih dari daftar Pelanggan atau ketik baru), alamat dan patokan, paket (menu berlayanan Langganan atau Keduanya), jatah, hari kirim, porsi per kirim, jam, tanggal mulai, dan pantangan. Di bawahnya tampil perkiraan tanggal habis. Pelanggan baru tidak otomatis ditambahkan ke daftar Pelanggan.

### Sentuhan di Pesanan

Setelah pesanan berisi paket Langganan diterima, rincian pesanannya menampilkan tombol "Atur jadwal" menuju `/dashboard/langganan?tampil=dicek`.

## Gerak

Pergantian tanggal menggeser isi sedikit sesuai arahnya, batang jatah bergerak ke nilai barunya, dan centang terkirim muncul halus. Semuanya mati saat `prefers-reduced-motion`. Tidak ada gerak yang berulang sendiri.

## Belum dikerjakan

Pembayaran, kurir, kapasitas bersama, libur usaha, selisih harga menu premium, dan pengembalian uang. Isian "Cutoff pemesanan" di Pengaturan belum tersimpan dan sengaja tidak disentuh. Data hanya ada di satu browser sampai server tersedia.
