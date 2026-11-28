# Arsitektur Sistem — Portal Resmi Kalurahan Trimulyo

## 1. Gambaran Umum
Portal Resmi Kalurahan Trimulyo (`trimulyo.sleman-desa.id`) adalah aplikasi web publik berbasis **Next.js 16 (App Router, Turbopack)** dan **React 19** yang berfungsi sebagai lapisan presentasi terpadu dan *API aggregator* untuk layanan digital, berita kalurahan, transparansi anggaran (APBKal), statistik kependudukan (27 kategori), Indeks Desa Mandiri (IDM), SDGs, PPID, Posyandu, Survei Kepuasan Masyarakat (SKM), dan pemantauan sensor IoT.

## 2. Aliran Data Makro (Presentation → Logic → Upstream / Data Layer)

```mermaid
flowchart TD
    Client["Presentation Layer (React 19 Client & Server Components)"]
    Hooks["Custom Hooks (useExternalNews, useHolidays, useWeatherAnimation, usePWAInstall)"]
    ApiRoutes["Next.js App Router API (/app/api/*)"]
    HybridNews["lib/wordpress.ts (3-Layer Hybrid News Engine)"]
    ApiHelpers["lib/api-helpers.ts & lib/api-service.ts"]
    WP["Layer 1: WordPress REST API (<WORDPRESS_API_URL>/wp-json/wp/v2)"]
    LocalJSON["Layer 2: Local WXR/Webhook Store (data/wp-posts.json & data/idm-data.json)"]
    OpenSID["Layer 3: OpenSID Trimulyo (trimulyo.sleman-desa.id/internal_api/*)"]
    External["Kemendesa (IDM & SDGs) + Open-Meteo (Cuaca) + ThingSpeak (IoT)"]

    Client --> Hooks
    Hooks --> ApiRoutes
    ApiRoutes --> HybridNews
    ApiRoutes --> ApiHelpers
    HybridNews --> WP
    HybridNews --> LocalJSON
    HybridNews --> OpenSID
    ApiHelpers --> OpenSID
    ApiHelpers --> External
```

## 3. Pemisahan Lapisan (Layer Separation)

| Lapisan | Direktori Utama | Tanggung Jawab |
|---|---|---|
| **Presentation Layer** | `app/**/page.tsx`, `components/**` | Halaman publik, kartu berita, grafik statistik Recharts, peta interaktif Leaflet, navigasi responsif desktop & mobile, serta PWA install prompt. |
| **State & Hook Layer** | `hooks/useExternalNews.ts`, `hooks/useHolidays.ts`, `hooks/useWeatherAnimation.ts`, `hooks/usePWAInstall.ts` | Pengambilan data dinamis di sisi klien (`cache: "no-store"`), manajemen siklus hidup cuaca real-time (koordinat Kantor Kalurahan Trimulyo `-7.6820418, 110.3574718`), dan deteksi instalasi PWA. |
| **API Aggregator Layer** | `app/api/**/route.ts` | Proxy server-side untuk menghindari pembatasan CORS, normalisasi format respons (`createSuccessResponse` / `createErrorResponse`), caching terkontrol, dan fallback berlapis. |
| **Service & Integration Layer** | `lib/wordpress.ts`, `lib/opensid.ts`, `lib/api-service.ts`, `lib/api-helpers.ts`, `lib/thingspeak.ts` | Orkestrasi berita 3-lapis (WordPress Live → Local WXR/Webhook Store `data/wp-posts.json` → OpenSID), integrasi 27 endpoint statistik OpenSID, sensor IoT ThingSpeak, serta kalkulasi IDM & SDGs. |
| **Data & Schema Layer** | `data/wp-posts.json`, `data/idm-data.json`, `prisma/schema.prisma` | Penyimpanan artikel lokal hasil impor WXR/webhook (437 artikel), snapshot IDM multi-tahun, dan skema ORM Prisma (MySQL) untuk ekspansi modul internal. |

## 4. Arsitektur Hybrid Berita 3-Lapis (`lib/wordpress.ts`)
1. **Lapis 1 (Live WordPress REST API):** Mengambil langsung dari `<WORDPRESS_API_URL>/wp-json/wp/v2/posts?_embed=1` menggunakan `fetch()` standar (`cache: "no-store"`) dan otomatis menyimpan artikel baru ke penyimpanan lokal.
2. **Lapis 2 (Local WXR / Webhook JSON Store):** Membaca `data/wp-posts.json` (437 artikel terurut dari yang terbaru dengan deteksi perubahan file real-time via `mtimeMs`, dibangun melalui `scripts/import-wp-xml.js` atau diperbarui lewat webhook `POST /api/wp-posts`).
3. **Lapis 3 (OpenSID Fallback):** Mengambil dari `https://trimulyo.sleman-desa.id/internal_api/arsip` apabila Lapis 1 dan Lapis 2 tidak mengembalikan hasil.
