<p align="center">
  <img src="public/images/logo.webp" width="110" alt="Logo Kalurahan Trimulyo" />
</p>

# Portal Resmi Kalurahan Trimulyo

Portal web resmi Pemerintah Kalurahan Trimulyo, Kapanewon Sleman, Kabupaten Sleman, D.I. Yogyakarta. Aplikasi ini berfungsi sebagai lapisan presentasi publik dan *API aggregator* untuk menyajikan berita kalurahan, transparansi anggaran (APBKal), 27 kategori statistik kependudukan, Indeks Desa Mandiri (IDM), SDGs Desa, PPID, Posyandu, Survei Kepuasan Masyarakat (SKM), serta layanan digital warga.

## Daftar Isi
- [Fitur & Sumber Data](#fitur--sumber-data)
- [Tech Stack](#tech-stack)
- [Mulai Cepat](#mulai-cepat)
- [Skrip NPM](#skrip-npm)
- [Variabel Environment](#variabel-environment)
- [Dokumentasi Teknis (`.docs/`)](#dokumentasi-teknis-docs)

## Fitur & Sumber Data
1. **Berita Hybrid 3-Lapis (`lib/wordpress.ts`):**
   - **Lapis 1:** WordPress REST API (`<WORDPRESS_API_URL>/wp-json/wp/v2/posts`).
   - **Lapis 2:** Penyimpanan artikel lokal (`data/wp-posts.json` hasil ekstraksi `scripts/import-wp-xml.js` maupun sinkronisasi webhook `POST /api/wp-posts`).
   - **Lapis 3:** Fallback otomatis ke API arsip OpenSID (`https://trimulyo.sleman-desa.id/internal_api/arsip`).
2. **Statistik & Pemerintahan (OpenSID Trimulyo):** 27 kategori statistik demografi/kesehatan/sosial, realisasi APBKal, pembangunan fisik, peta GIS wilayah (`-7.6820418, 110.3574718`), dan direktori PPID.
3. **Indeks Desa Mandiri (IDM) & SDGs Desa:** Integrasi API Kemendesa (kode wilayah `3404132005`) beserta cadangan lokal `data/idm-data.json`.
4. **Layanan Eksternal & Cuaca Real-Time:** Prakiraan cuaca Open-Meteo akurat untuk titik Kantor Kalurahan Trimulyo, pemantauan IoT ThingSpeak, dan pengalihan langsung `/lapak` ke marketplace UMKM resmi [Padi Trimulyo](https://paditrimulyo.com/).

## Tech Stack
| Lapisan | Teknologi | Versi |
|---|---|---|
| Framework | Next.js (App Router, Turbopack, React Compiler) | `16.0.10` |
| UI Runtime | React & React DOM | `^19.2.0` |
| Styling & Komponen | Tailwind CSS v4 + Radix UI + Lucide Icons | `^4` |
| Visualisasi & GIS | Recharts + Leaflet / React-Leaflet | `^2.15.4` / `^1.9.4` |
| ORM (Opsional) | Prisma Client (MySQL) | `^6.18.0` |

## Mulai Cepat

1. **Instal dependensi & generate Prisma Client:**
   ```bash
   npm install
   npx prisma generate
   ```

2. **(Opsional) Perbarui data berita lokal dari ekspor XML WordPress:**
   ```bash
   node scripts/import-wp-xml.js
   ```

3. **Jalankan server development:**
   ```bash
   npm run dev
   ```

4. **Build dan jalankan production:**
   ```bash
   npm run build
   npm run start
   ```

## Skrip NPM
| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server development Next.js |
| `npm run build` | Mengompilasi build production |
| `npm run start` | Menjalankan server production (default port `5090`) |
| `npm run lint` | Memeriksa kualitas kode dengan ESLint (`--max-warnings 0`) |
| `npm run db-generate` | Menjalankan `prisma generate` |

## Variabel Environment
> Simpan konfigurasi di berkas `.env` lokal/server (tidak pernah di-commit ke Git).

| Variabel | Wajib | Keterangan |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Ya (Prod) | URL publik portal (`https://trimulyo.sleman-desa.id`) |
| `WORDPRESS_API_URL` | Opsional | Base URL WordPress (`https://trimulyosid.slemankab.go.id/home`) |
| `WP_WEBHOOK_SECRET` | Opsional | Secret token untuk endpoint sinkronisasi `POST /api/wp-posts` |
| `OPENSID_API_URL` | Opsional | Base URL OpenSID (`https://trimulyo.sleman-desa.id`) |
| `PORT` | Opsional | Port aplikasi Node.js |

## Dokumentasi Teknis (`.docs/`)
| Dokumen | Isi |
|---|---|
| [Arsitektur](.docs/architecture.md) | Aliran data makro dan arsitektur berita hybrid 3-lapis |
| [Spesifikasi API](.docs/api-spec.md) | Daftar lengkap endpoint `/api/*`, parameter, dan sumber data |
| [Skema Database](.docs/database.md) | Struktur penyimpanan JSON aktif dan 22 model Prisma |
| [Peta Route](.docs/routes.md) | Peta seluruh halaman publik dan route API |
| [Graf Dependensi](.docs/dependency-graph.md) | Klasifikasi file core, shared components, dan leaf modules |
| [Panduan Deploy](.docs/deployment.md) | Langkah build, PM2 `ecosystem.config.js`, matriks env, dan rollback |
| [Design System](.docs/design-system.md) | Token warna Crimson/Red Trimulyo, tipografi, dan geometri |
| [Tech Stack](.docs/tech-stack.md) | Inventaris lengkap dependensi produksi dan development |
| [Quality Review](.docs/quality_review.md) | Hasil verifikasi `tsc`, ESLint, dan audit kualitas kode |
| [Issue Tracker](.docs/issues.md) | Riwayat bug yang ditemukan dan status penyelesaiannya |
