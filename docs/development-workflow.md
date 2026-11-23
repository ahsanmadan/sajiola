# Git workflow Sajiola

## Branches

- `main` adalah cabang rilis. Promosikan dari `develop` hanya setelah seluruh aplikasi dalam scope selesai dan lulus verifikasi.
- `develop` adalah cabang integrasi.
- Buat satu branch pendek per fitur/perbaikan yang koheren dari `develop`, misalnya `feat/landing-page-sajiola` atau `fix/mobile-navigation`.
- Hindari satu branch untuk beberapa fitur yang tidak terkait. Hapus branch setelah PR digabung.

## Pull requests

- PR fitur/perbaikan menargetkan `develop`.
- PR rilis menargetkan `main` dan bersumber dari `develop`.
- Pembuat PR dapat menggabungkan sendiri setelah pemeriksaan CI lulus; approval anggota tim lain tidak diwajibkan.
- Gunakan **Rebase and merge** supaya commit Conventional tetap ada tanpa merge commit tambahan.
- Workflow CI dipasang sebagai satu commit bootstrap awal ke `develop` karena belum ada CI untuk memeriksa PR pemasangan CI. Setelah bootstrap, perubahan fitur/perbaikan masuk lewat PR.

## Commit messages

Gunakan subset Conventional Commits:

```text
feat(landing-page): add public marketing page
fix(navigation): prevent mobile overflow
docs(workflow): document branch rules
ci(actions): validate pull requests
```

Tipe yang diterima CI: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`. Scope opsional. Buat tiap commit sebagai perubahan logis yang bisa dipahami atau dibatalkan sendiri; hindari `wip`, `update`, dan pesan yang tidak menjelaskan perubahan.

## CI dan CD

- CI berjalan untuk PR ke `develop`/`main` dan push ke `develop`/`main`.
- Pemeriksaan saat ini: format commit, typecheck seluruh workspace, dan build seluruh workspace.
- Lint dan suite test produk belum tersedia; tambahkan ke CI ketika repo memilikinya.
- CD/deploy belum dikonfigurasi. Provider dan environment preview/staging/production belum dipilih.

## Batas proteksi GitHub

Repo saat ini private pada paket GitHub yang tidak mengizinkan branch protection/rulesets. CI dapat melaporkan status, tetapi tidak dapat memblokir merge atau push langsung secara teknis. Jangan mengubah repo menjadi public. Terapkan disiplin PR secara manual sampai paket GitHub yang mendukung proteksi tersedia.
