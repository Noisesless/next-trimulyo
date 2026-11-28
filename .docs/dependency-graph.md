# Graf Dependensi & Klasifikasi Modul — Portal Resmi Kalurahan Trimulyo

## 1. Critical Core Files (Perubahan Berdampak Seluruh Aplikasi)
File-file ini diimpor oleh banyak halaman atau mengatur pipeline utama aplikasi:
- `app/layout.tsx` — Root layout yang memuat `Header`, `Footer`, `MobileNavigationWrapper`, `FloatingSKMButton`, `CustomToast`, `BackToTop`, dan `PWAInstallPrompt`.
- `app/globals.css` — Definisi seluruh token tema Tailwind v4 (`--primary: #dd2d4a`, `--secondary: #f26a8d`, `--accent: #880d1e`, `--background`, `--card`, `--border`).
- `lib/api-service.ts` & `lib/api-helpers.ts` — Klien HTTP dasar untuk seluruh integrasi OpenSID, SDGs, IDM, dan layanan eksternal.
- `lib/wordpress.ts` — Engine berita hybrid 3-lapis (Live WordPress REST API → Local `data/wp-posts.json` → OpenSID Fallback).
- `lib/useTranslation.ts` & `lib/translation.json` — Penyedia kamus lokalisasi teks antarmuka.
- `next.config.ts` — Konfigurasi Next.js 16, `reactCompiler: true`, `remotePatterns` gambar, dan optimasi bundle.

## 2. High-Impact Shared Components & Hooks
- `hooks/useExternalNews.ts` — Hook konsumsi berita yang digunakan oleh Beranda (`HomePageClient.tsx`), Daftar Berita (`app/berita/page.tsx`), dan Detail Berita (`app/berita/[slug]/page.tsx`).
- `components/ui/custom/ImageFallback.tsx` — Komponen pembungkus `next/image` dengan penanganan `unoptimized` untuk domain eksternal dan fallback otomatis.
- `components/layout/Header.tsx`, `components/layout/Footer.tsx`, `components/layout/MobileNavigation.tsx` — Navigasi utama lintas perangkat.
- `components/berita/NewsCard.tsx` & `components/berita/NewsSidebar.tsx` — Komponen kartu dan sidebar berita (kategori, tag, arsip bulanan, berita terbaru).
- `components/ui/custom/WeatherCard.tsx` & `hooks/useWeatherAnimation.ts` — Widget dan animasi cuaca real-time berbasis koordinat Kalurahan Trimulyo (`-7.6820418, 110.3574718`).

## 3. Leaf Modules & Data Scripts
- `app/statistik/[kategori]/page.tsx` & `app/api/statistik/[kategori]/route.ts` — Modul spesifik per kategori statistik kependudukan.
- `app/lapak/page.tsx` — Modul redirect langsung ke `https://paditrimulyo.com/`.
- `scripts/import-wp-xml.js` — Skrip CLI independen untuk mengekstrak ekspor XML WordPress (WXR) menjadi `data/wp-posts.json`.
