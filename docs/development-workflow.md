# Alur kerja Git Sajiola

## Branch

- `develop` adalah cabang integrasi; `main` adalah cabang rilis.
- Buat satu branch berumur pendek dari `develop` untuk setiap fitur/perbaikan, misalnya `feat/menu-langganan` atau `fix/navigasi-mobile`.
- Setelah squash ke `develop`, mulai pekerjaan berikutnya dari branch baru. Jangan lanjutkan branch yang sudah di-squash.
- Branch yang selesai tetap disimpan sesuai arahan dosen; auto-delete branch GitHub nonaktif.

## Commit

CI memeriksa judul PR dan pesan commit dengan pola Conventional Commits. Formatnya:

```text
tipe: penjelasan singkat
```

Gunakan tipe yang sesuai, misalnya `feat`, `fix`, `docs`, `style`, `refactor`, `chore`. CI juga menerima `perf`, `test`, `build`, `ci`, dan `revert` bila memang cocok.

Contoh:

```text
feat: tambah halaman menu langganan
fix: cegah navigasi melebar di ponsel
docs: jelaskan alur pull request
```

Satu commit sebaiknya menjelaskan satu langkah yang mudah dipahami. Boleh ada beberapa commit selama pengerjaan branch fitur; commit-commit itu tetap terlihat pada PR, tetapi ke `develop` digabung menjadi satu commit. Hindari pesan seperti `update`, `wip`, atau `perubahan lagi` karena CI akan menolaknya.

## Pull request

- PR fitur/perbaikan dibuat dari branch fitur ke `develop`.
- Judul PR mengikuti format commit, misalnya `feat: tambah halaman menu langganan`. Judul ini menjadi judul commit squash di `develop`.
- Isi PR cukup menjelaskan perubahan dan cara memeriksanya. Gunakan template PR sebagai pengingat.
- Jika pekerjaan belum selesai, buat **Draft PR**. Ubah menjadi siap ditinjau setelah perubahan selesai.
- Sebelum merge, pastikan `Validate` lulus, branch sudah mengikuti target, dan semua percakapan review selesai.
- Merge PR ke `develop` dengan **Squash and merge**. Periksa judul dan pesan commit yang akan dibuat. Jangan hapus branch setelah merge.

## Rilis

- PR rilis dibuat dari `develop` ke `main` setelah versi yang akan dirilis siap.
- Merge PR rilis dengan **Create a merge commit**. Merge commit menjaga hubungan riwayat `develop` dan `main` untuk rilis berikutnya.
- `main` tetap mewajibkan PR, `Validate`, dan penyelesaian percakapan; force-push dan penghapusan branch tetap diblokir.

## Pemeriksaan otomatis

GitHub Actions menjalankan pemeriksaan judul PR/pesan commit, typecheck, dan build. Commit merge otomatis pada rilis `main` tidak diperiksa sebagai commit biasa; commit perubahan di dalamnya tetap diperiksa. `Validate` wajib lulus untuk PR ke `develop` maupun `main`. Jangan melewati atau menonaktifkan pemeriksaan.

feat/dashboard
Lindungi `develop` dan `main` dengan ruleset yang mewajibkan pull request, pemeriksaan CI, dan riwayat linear, serta memblokir force-push dan penghapusan branch. Sampai ruleset aktif, CI hanya melaporkan status dan tidak memblokir merge atau push langsung; gunakan disiplin PR secara manual.
=======
CD/deployment belum dikonfigurasi.
develop
