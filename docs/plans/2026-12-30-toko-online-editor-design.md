# Rencana induk: editor Toko online sekelas Shopify, versi lokal

Baca file ini lebih dulu setelah compact. Ini satu-satunya sumber rencana. Diperbarui 30 Des 2026.

## Posisi sekarang

- **Tahap 1 sampai 3 selesai dibuat dan diuji, belum di-commit.** Pengguna menyetujui tahap 1 sampai 3, alamat `/usaha/{slug}`, dan perubahan sidebar serta Pengaturan pada 30 Des 2026.
- **Penyamaan dengan Shopify selesai dibuat dan diuji, belum di-commit, menunggu penilaian pengguna.** Pengguna meminta tata letak, animasi, dan efek sorot setara tema Shopify atau lebih baik.
  - Toko: spanduk foto selayar penuh, kepala tembus yang menyingkir saat digulir, panel menu dengan foto, galeri menu dengan foto kedua dan tambah cepat, teks berjalan, kartu kategori berfoto, nama toko besar di kaki. Tema awal baru: "Etalase foto".
  - Editor: bilah atas terang dengan tab Bagian dan Tema, alat langsung di pratinjau (naik, turun, gandakan, sembunyikan, hapus, tambah), setelan Gerak hidup atau tenang.
  - Gambar contoh di `apps/web/public/assets/toko/` dibuat dengan ChatGPT milik pengguna.
- **Berhenti di sini.** Sisa tahap 4 sampai 6 diputuskan setelah pengguna mencoba.
- Editor: `app/(editor)/dashboard/toko-online/atur/`. Model halaman: `app/_pelanggan/halaman.ts`, perubahan di `ubah-halaman.ts`, urungkan di `riwayat.ts`. Bagian toko: `app/toko/bagian/`. Kontrak bersama Dashboard: `app/_usaha/`, harus sama persis di kedua worktree.
- Perubahan Dashboard (sidebar, Pengaturan, `dashboard/toko-online/`) dibuat Agent Dashboard di worktree-nya dan disalin ke sini untuk diuji. Saat digabung, commit di `feat/dashboard` dulu, lalu buang salinan di sini sebelum merge supaya tidak bentrok.
- Server dev 3002 menyimpan potongan kode lama sehingga `/usaha/...` galat 500 di sana. Perlu dinyalakan ulang.
- `next build` mengunduh huruf dari Google Fonts. Sekali gagal karena jaringan, lalu lulus saat diulang.

## Harapan pengguna

- Halaman toko harus terintegrasi dengan dashboard pemilik. Semua data diisi di dashboard, halaman toko hanya menampilkan.
- Pemilik bisa mendesain tokonya sejauh toko Shopify di daftar 50 toko, tanpa menulis kode.
- Targetnya sekelas editor tema Shopify, semuanya lokal dulu.
- Tampilan harus bagus di ponsel dan desktop. Sisi kiri dan kanan tidak boleh terasa kosong.
- Komponen dashboard memakai Animate UI yang sudah ada. Identitas Sajiola tidak diubah.
- Agent utama bertindak sebagai ketua yang tegas dan berstandar tinggi. Pekerjaan Haiku yang tidak sesuai harus ditolak.
- Agent Pelanggan ditunjuk pengguna sebagai komando Agent Dashboard untuk fitur ini. Arahan ke Dashboard datang dari Agent Pelanggan, boleh lewat Herdr.
- Untuk tiap tugas, pikirkan dulu siapa yang paling tepat mengerjakan: Haiku atau agent utama.
- Kalau pengguna bertanya, jawab pertanyaannya dulu. Jangan langsung mengerjakan.
- Jawaban singkat dalam bahasa Indonesia.

## Aturan yang tetap berlaku

- Tetap di worktree `sajiola-pelanggan`, branch `feat/pelanggan`. Jangan mengubah file di worktree lain. Perubahan di area dashboard dikerjakan Agent Dashboard atas arahan Agent Pelanggan.
- Tidak ada commit, push, PR, merge, pemasangan dependensi, atau penghapusan data tanpa persetujuan pengguna. Setiap commit perlu persetujuan sendiri.
- Saat commit disetujui, jangan ikutkan `next-env.d.ts` dan `.serena/`.
- Pekerjaan baru disebut selesai setelah `check-types` dan `build` lulus, dijalankan sendiri oleh agent utama.
- `app/globals.css` dan `components/` memengaruhi dashboard. Jangan diubah tanpa koordinasi.
- Server dev port 3002 bukan milik sesi ini. Jangan dihentikan. Server uji sendiri memakai port 3012 dan dihentikan setelah selesai.
- Teks antarmuka tanpa em dash. Jangan mengarang data, klaim, atau ulasan.
- Setelah perubahan, catat di vault: `Log Progres.md`, `AI-Handoff.md`, dan `Keputusan.md` bila ada keputusan baru.

## Tahap kerja dan perkiraan waktu

Waktu adalah perkiraan kasar waktu kerja agent. Tidak termasuk penilaian pengguna, revisi desain, batas pemakaian, dan koordinasi.

| Tahap | Isi | Perkiraan |
|---|---|---|
| 1. Fondasi | Halaman tersusun dari bagian, tiap bagian berisi blok. Simpanan lama dipindah ke bentuk baru | 40 sampai 60 menit |
| 2. Editor | Geser, tambah, duplikat, sembunyikan, hapus, urungkan, klik di pratinjau, mode ponsel | 50 sampai 70 menit |
| 3. Sambungan | Menu dashboard, gambar lokal, draf dan terbitkan, sidebar, Pengaturan | 35 sampai 50 menit |
| 4. Pustaka | Sekitar 20 jenis bagian dan 6 tema awal | 45 sampai 60 menit |
| 5. Halaman lain | Tentang, detail menu, kategori, navigasi | 30 sampai 45 menit |
| 6. Uji menyeluruh | Desktop, ponsel, keyboard, perbaikan | 30 sampai 45 menit |

Total sekitar 4 sampai 5,5 jam. Tahap 1 sampai 3 sekitar 2 sampai 3 jam dan sudah menghasilkan versi yang bisa dipakai.

**Berhenti setelah tahap 3.** Pengguna mencoba dulu, baru diputuskan lanjut ke tahap 4 sampai 6.

## Hasil yang harus ada di akhir tahap 3

1. Dashboard punya menu Toko online di grup Saluran penjualan.
2. Pemilik bisa menggeser, menambah, menduplikat, menyembunyikan, dan menghapus bagian serta blok, lalu mengurungkannya.
3. Perubahan langsung terlihat di pratinjau, dan pelanggan baru melihatnya setelah Terbitkan ditekan.
4. Menu Aktif dari dashboard tampil di toko. Menu Draf dan Tidak terdaftar tidak tampil.
5. Slug, status layanan, dan wilayah antar dari Pengaturan dipakai halaman toko dan bertahan setelah dimuat ulang.
6. Keranjang, pencarian, dan saringan yang sudah ada tetap berfungsi.

## Asal data

| Data | Diisi di | Kondisi sekarang |
|---|---|---|
| Menu, harga, deskripsi, kategori, foto | Dashboard, Menu | Tersimpan di `sajiola-menu-catalog-v1`, belum dibaca halaman toko |
| Slug, status layanan, wilayah antar | Dashboard, Pengaturan | Hanya `useState`, hilang saat dimuat ulang |
| Nama, logo, tema, susunan bagian | Dashboard, Toko online (baru) | Sebagian ada di `/toko/[slug]/pratinjau`, tersimpan di `sajiola_tampilan_toko_v1:{slug}` |

## Rancangan data

Usulan agent, boleh disesuaikan saat dikerjakan.

- **Halaman:** versi, tema, pengumuman, kepala, daftar bagian.
- **Tema:** tiga warna pemilik (gelap, langganan, acara) dan satu pasangan huruf. Warna turunan tetap lewat `turunkanWarna` supaya kontras minimal 4,5:1.
- **Bagian:** id, jenis, sembunyi, latar (terang, warna toko, gelap), isian, daftar blok.
- **Blok:** id, jenis (judul, teks, tombol, foto, langkah, poin), sembunyi, isian.
- **Daftar jenis:** satu berkas per jenis bagian. Isinya label, nilai awal, daftar isian, blok yang boleh dipakai, batas jumlah, dan komponen tampilannya. Satu formulir umum membaca daftar isian itu, jadi tidak perlu membuat formulir terpisah per bagian. Ini mengikuti cara skema bagian di Shopify.
- **Draf dan terbit:** dua salinan halaman per toko. Editor mengubah draf, halaman toko membaca yang terbit.
- **Urungkan:** riwayat salinan draf dengan batas jumlah. Ketikan beruntun dihitung satu langkah.
- **Gambar:** disimpan di IndexedDB, halaman hanya menyimpan id gambarnya. Alasannya ruang localStorage kecil dan sudah dipakai foto menu. SVG dan gambar dari alamat luar tetap ditolak.
- **Data rusak atau versi lama:** kembali ke nilai aman, tidak membuat halaman gagal tampil.
- **Data menu untuk toko:** disusun dari daftar kolom yang diizinkan saja, yaitu id, nama, deskripsi, kategori, layanan, harga, label porsi, dan foto. Harga modal, stok, SKU, barcode, dan data kirim tidak boleh ikut.
- Bentuk data disiapkan agar bisa dipindah ke API tanpa membongkar editor.

## Jenis bagian untuk tahap 1

| Bagian | Sifat | Yang bisa diatur |
|---|---|---|
| Pengumuman | Bisa disembunyikan, selalu paling atas | Satu kalimat |
| Kepala | Terkunci di atas | Nama dan logo |
| Spanduk | Bisa digeser dan disembunyikan | Kalimat utama, sambutan, foto atau warna polos, foto khusus ponsel |
| Pilihan layanan | Bisa digeser dan disembunyikan | Tampil hanya jika dua layanan tersedia |
| Menu | Wajib, bisa digeser | Judul, gaya petak, rak, atau baris |
| Kategori menu | Bisa ditambah dan dihapus | Judul, isinya dari kategori di Menu |
| Keunggulan | Bisa ditambah dan dihapus | 2 sampai 4 poin singkat |
| Cara pesan | Bisa ditambah dan dihapus | Judul dan 2 sampai 5 langkah |
| Teks dan foto | Bisa ditambah dan dihapus | Judul, isi, foto, sisi foto |
| Wilayah antar | Bisa ditambah dan dihapus | Judul, isinya dari Pengaturan |
| Kaki | Terkunci di bawah | Tidak ada |

- Tiga tata letak lama (pintu, spanduk, daftar) menjadi tiga tema awal. Panel kiri yang menempel pada tata letak daftar tidak dipertahankan, karena tidak bisa ikut digeser.
- Tema awal harus sudah terlihat bagus sebelum diisi, karena foto pemilik belum tentu bagus.
- Foto unggahan biasanya berlatar, sedangkan foto contoh transparan. Kartu menu harus bagus untuk keduanya.
- Testimoni ditunda, karena ulasan harus dari pelanggan nyata.
- Tanya jawab tidak dibuat, karena tidak terlihat di halaman depan yang diaudit.

## Rancangan editor

- Alamat `/dashboard/toko-online` berisi ringkasan dan tombol Atur tampilan. Editornya layar penuh seperti Shopify.
- Kiri: daftar bagian dan blok, lalu isian bagian yang dipilih. Kanan: pratinjau, Desktop atau Ponsel. Atas: urungkan, ulangi, Buang, Simpan draf, Terbitkan.
- Geser memakai `Reorder` dari `motion` yang sudah terpasang. Tidak ada dependensi baru.
- Setiap bagian dan blok juga punya tombol naik dan turun, untuk keyboard, pembaca layar, dan ponsel.
- Klik bagian di pratinjau memilih bagian itu di daftar. Pesan antar bingkai tetap diperiksa asal dan sumbernya.
- Saat ruang penyimpanan penuh, tampilkan pesan dan jangan menghapus simpanan lama.

## Pembagian tugas

Patokan: kalau salahnya langsung terlihat dan mudah diperbaiki, serahkan ke Haiku. Kalau salahnya tersembunyi atau merusak bagian lain, kerjakan sendiri.

| Agent utama | Haiku 5.5 |
|---|---|
| Bentuk data bagian dan blok, pemindahan simpanan lama | Jenis bagian lain, meniru satu contoh jadi |
| Geser, urungkan, pratinjau langsung | Daftar isian tiap bagian, meniru contoh |
| Penyimpanan, draf, terbitkan | Mengisi data tema awal sesuai arahan |
| Sambungan ke Menu | Menulis tes dari daftar kasus yang ditentukan |
| Arah desain dan contoh pertama (Spanduk) | Memeriksa tampilan di tiap ukuran layar |
| File dashboard yang dipakai bersama | Mencari teks, label, atau tombol yang terlewat |

Urutan: agent utama menyelesaikan model, daftar jenis, dan bagian Spanduk sampai lulus. Setelah itu baru Haiku dipanggil.

### Isi wajib setiap perintah ke Haiku

1. Tujuan satu kalimat.
2. File yang boleh dibuat atau diubah. Selain itu dilarang.
3. File contoh yang harus ditiru.
4. Larangan: commit, memasang dependensi, menjalankan build atau server, mengubah file bersama, mengarang data, em dash.
5. Syarat lulus yang bisa diperiksa, termasuk perilaku ponsel, keyboard, dan data kosong.
6. Bentuk laporan maksimal 8 baris, termasuk apa yang belum dikerjakan.

### Cara menilai hasil Haiku

1. Laporan tidak dipercaya begitu saja. Baca kodenya, jalankan `check-types` dan `build`, lihat hasilnya di layar.
2. Penolakan menyebut file, baris, dan apa yang salah. Hampir benar tetap ditolak.
3. Gagal dua kali, agent utama mengambil alih.
4. Satu file satu pekerja, maksimal dua atau tiga Haiku sekaligus.
5. Hanya agent utama yang menjalankan `build`, supaya tidak bertabrakan.

Pengalaman audit: Haiku salah menilai Troubadour, dan satu Haiku memakai sekitar 90 ribu token.

## Komando Agent Dashboard

Ditunjuk pengguna pada 30 Des 2026. Belum ada tugas yang dikirim.

**Cara menghubungi**
- Terminal Herdr `t11`, worktree `sajiola-dashboard-baru`, branch `feat/dashboard`, sesi `sajiola - agent dashboard`. Alamat bisa berubah, jadi periksa dulu dengan `hc ls`.
- Perintah: `hc send t11 "<pesan>"`, `hc wait t11`, `hc read t11`. Cadangannya pesan antar sesi ke `sajiola - agent dashboard`.
- Periksa statusnya dulu. Jangan memotong pekerjaan yang sedang berjalan.
- Setiap pesan menyebut pengirimnya Agent Pelanggan, atas penunjukan pengguna untuk fitur Toko online.

**Batas wewenang**
- Hanya untuk fitur Toko online. Pekerjaan Dashboard lain tetap mengikuti arahan pengguna.
- Agent Pelanggan tidak bisa mewakili persetujuan pengguna untuk commit, push, PR, merge, dependensi, atau penghapusan data.
- Jangan mematikan sesi atau server milik pekerja lain.
- Saat mulai, beri tahu CEO Ahsan (`t12`) dan Project Manager (`t7`) supaya Dashboard tidak menerima arahan yang bertentangan.

**Tugas untuk Agent Dashboard**
1. Laporkan dulu perubahan yang belum di-commit pada sidebar, Pengaturan, dan Menu.
2. Tambah tautan Toko online di grup Saluran penjualan.
3. Simpan slug, status layanan, dan wilayah di Pengaturan, memakai kunci dan bentuk data yang ditentukan Agent Pelanggan.
4. Buat halaman ringkasan `/dashboard/toko-online` yang membuka editor.
5. Tinjau editor supaya selaras dengan gaya dashboard.

**Dipegang Agent Pelanggan:** bentuk data, editor, halaman toko, pembacaan katalog menu, dan penilaian akhir. Hasil Dashboard diperiksa dengan standar yang sama seperti hasil Haiku.

**Satu server untuk uji bersama (diperiksa 30 Des 2026):** penyimpanan browser terpisah per port, jadi data yang diisi di port 3000 tidak terbaca di port 3002. Worktree pelanggan sudah berisi dashboard, dan `/dashboard`, `/dashboard/menu`, `/dashboard/pengaturan`, serta halaman toko semuanya merespons 200 di port 3002. Uji bersama cukup memakai port 3002 untuk keduanya.

**Menyamakan versi dashboard, belum disetujui pengguna:** `feat/dashboard` 18 commit lebih baru, termasuk menu dengan sampai lima foto. `feat/pelanggan` belum punya commit sendiri dan tidak ada file yang sama-sama berubah, jadi bisa dimajukan dengan `git merge --ff-only feat/dashboard` tanpa commit baru. Lakukan sebelum tahap 1, lalu jalankan `check-types` dan `build` karena `globals.css` ikut berubah. Akibatnya PR pelanggan memuat commit Dashboard sampai `feat/dashboard` masuk ke develop, jadi PR Dashboard sebaiknya didahulukan.

## File yang disentuh

- Pelanggan: `apps/web/app/_pelanggan/`, `apps/web/app/toko/` (pindah ke `usaha/` bila disetujui). Alamat sudah terpusat di `alamatToko()`.
- Dashboard, baru: `apps/web/app/dashboard/toko-online/`.
- Dashboard, diubah pada tahap 3: `dashboard/components/dashboard-sidebar.tsx` (satu tautan) dan `dashboard/pengaturan/page.tsx` (menyimpan tiga data). Dikerjakan Agent Dashboard di worktree mereka.
- Kode lama yang dipakai ulang: `tampilan.ts`, `simpanan-tampilan.ts`, `atur-tampilan.tsx`, `etalase.tsx`, `pintu-layanan.tsx`, `petak-menu.tsx`, `rak-menu.tsx`, `saring-menu.tsx`, `keranjang.tsx`.

## Batas versi lokal

- Data hanya tersambung di satu browser. Pelanggan di perangkat lain belum melihat perubahan.
- Dashboard hanya mengenal satu usaha, jadi hanya `aisyah-food-healthy` yang tersambung. `rantang-bunda` dan `pesta-rasa` tetap contoh.
- Belum ada pemeriksaan pemilik, karena login belum aktif. API masih kerangka.
- Dashboard belum punya data minimal porsi dan isi paket. Menu dari dashboard memakai minimal 1 porsi dan tidak menampilkan isi paket.
- Tidak termasuk: elemen bebas di titik mana saja, hiasan yang menembus bagian, animasi khusus, kode sendiri, serta toko tema dan aplikasi pihak lain.

## Bukti dari 50 toko Shopify

Sumber: https://www.shopify.com/id/blog/shopify-stores, halaman depan versi desktop, dibuka 30 Des 2026. 46 toko bisa dinilai. Empat tidak bisa: Cocolab, United By Blue, Meow Meow Tweet, Fresh Heritage.

- 40 dari 46 halaman tersusun penuh dari bagian bertumpuk. Enam punya hiasan yang menembus batas bagian.
- Dawn dipakai Maguire, Lucy & Yak, The Crown Prints, dan Taza Chocolate. Horizon dipakai Cocolab, Blume, LastObject, dan GiveMeTap. Hasilnya terlihat berbeda.
- Sekitar 15 dari 48 toko memakai tema buatan sendiri atau situs terpisah. Ini perkiraan dari nama tema.
- Dari 43 toko yang dinilai Haiku, pembeda utamanya warna 17, foto 12, huruf 10, ilustrasi 4.
- Bagian yang sering muncul: spanduk 37, daftar produk 37, pengumuman 36, teks dan foto 34, kategori 27, keunggulan 15, testimoni 13.
- Editor tema di toko uji Shopify pengguna: daftar bagian di kiri dengan pegangan geser, tombol sembunyikan dan hapus, tambah bagian dengan gambar contoh, blok di dalam bagian, pengaturan tema terpisah, dan pratinjau di kanan.

## Alat uji

- Dari `apps/web`: `node "$(node -p "require.resolve('typescript/bin/tsc')")" --noEmit`, `node node_modules/next/dist/bin/next build`, dan `node --test app/_pelanggan/tampilan.test.mjs`. Perintah pnpm bermasalah di mesin ini.
- Skrip di `D:\Temp\claude\s\643477326701\scratchpad\opus\`: `cdp.mjs` (Chrome tanpa jendela), `tuji.mjs` (uji klik port 3012), `tfoto.mjs`, `tkol.mjs`. Folder ini sementara. Kalau hilang, tulis ulang.
- Hasil audit di `D:\Temp\claude\s\643477326701\scratchpad\shopify\`, gambar perbandingan `D:\Temp\claude\s\643477326701\scratchpad\tema-sama.png`.
- Ukuran layar yang diperiksa: 320, 390, 820, 1024, 1440, 1920.
