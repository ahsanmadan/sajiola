# Sajiola

Monorepo pnpm dan Turborepo untuk frontend Next.js (`apps/web`) dan backend NestJS (`apps/api`).

Gunakan Node.js dan Corepack, lalu jalankan:

```sh
corepack pnpm install
corepack enable --install-directory node_modules/.bin pnpm
corepack pnpm dev
```

Frontend: http://localhost:3000. Pemeriksaan API: http://localhost:3001/health.
Build production: `corepack pnpm build`; pemeriksaan tipe: `corepack pnpm check-types`.

Kerangka ini belum mengintegrasikan Tailwind, shadcn/ui, Clerk, Drizzle, PostgreSQL, atau Xendit.
