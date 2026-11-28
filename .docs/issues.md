# Issue Tracker — Portal Resmi Kalurahan Trimulyo

## Status Ringkas
- **OPEN:** `0`
- **RESOLVED:** `6`

---

## Daftar Issue (RESOLVED)

### [ISS-006] Link Lapak (`/lapak`) dan Link Sosial Media Footer Belum Mengarah ke URL Resmi Trimulyo
- **Status:** RESOLVED (2026-11-28)
- **Akar Masalah:** Tautan Facebook dan YouTube di `Footer.tsx` masih `#`, serta route `/lapak` belum mengarahkan pengunjung langsung ke `https://paditrimulyo.com/`.
- **Solusi:** Memperbarui `Footer.tsx` dengan URL resmi Facebook (`https://www.facebook.com/kalurahan.trimulyo.sleman/`), Instagram (`https://www.instagram.com/kalurahantrimulyo`), dan YouTube (`https://www.youtube.com/@kalurahantrimulyosleman2242`), serta mengarahkan `/lapak` (`app/lapak/page.tsx`, `Header.tsx`, `MobileNavigation.tsx`, `Footer.tsx`) langsung ke `https://paditrimulyo.com/`.

### [ISS-005] Koordinat Cuaca Masih Menggunakan Koordinat Pondokrejo
- **Status:** RESOLVED (2026-11-28)
- **Akar Masalah:** `WeatherCard.tsx` dan `useWeatherAnimation.ts` masih menggunakan koordinat `-7.6654545, 110.3073412` (Pondokrejo).
- **Solusi:** Mengganti koordinat pada `WeatherCard.tsx`, `useWeatherAnimation.ts`, dan `lib/mapUtils.ts` ke koordinat resmi Kantor Kalurahan Trimulyo (`-7.6820418, 110.3574718` dari `/api/peta`).

### [ISS-004] Toast Install PWA Menutupi Navigasi Mobile & Belum Memuat Logo Desa
- **Status:** RESOLVED (2026-11-28)
- **Akar Masalah:** `PWAInstallPrompt.tsx` berada di `bottom-4` (bertabrakan dengan `MobileNavigation` `h-16`), memakai ikon generik, dan menggunakan emoji unicode mentah pada petunjuk iOS.
- **Solusi:** Merombak `PWAInstallPrompt.tsx` dengan logo `/images/logo.webp` as-is, posisi `bottom-20 md:bottom-6`, aksen gradien merah Trimulyo, dan ikon `lucide-react`.

### [ISS-003] Gambar Berita WordPress Pecah (`403`) Saat Melewati Next.js Image Optimizer
- **Status:** RESOLVED (2026-11-28)
- **Akar Masalah:** Server-side optimizer `/_next/image` ditolak `HTTP 403` oleh Cloudflare `trimulyosid.slemankab.go.id` saat mengunduh gambar dari backend Node.js, sedangkan `app/berita/[slug]/page.tsx` memakai `<Image>` mentah.
- **Solusi:** Mengaktifkan `unoptimized` otomatis untuk URL eksternal di `ImageFallback.tsx` serta menggunakan `ImageFallback` pada halaman detail berita dan berita terkait.

### [ISS-002] Ekstraksi `_thumbnail_id` Gagal pada `scripts/import-wp-xml.js`
- **Status:** RESOLVED (2026-11-28)
- **Akar Masalah:** Regex di `scripts/import-wp-xml.js` mencari `<wp:post_id><![CDATA[...]]></wp:post_id>`, padahal format WXR WordPress menyimpan `<wp:post_id>2305</wp:post_id>` tanpa `CDATA`.
- **Solusi:** Memperbaiki parser WXR dua tahap (`attachmentById` & `attachmentByParent`) sehingga 405+ artikel berhasil dipetakan ke URL gambar aslinya dan diurutkan dari yang terbaru.

### [ISS-001] Integrasi Berita WordPress Salah Path (`/wp-json` vs `/home/wp-json`) & Tidak Terhubung ke Hook Berita
- **Status:** RESOLVED (2026-11-28)
- **Akar Masalah:** `lib/wordpress.ts` dan `app/api/wp-posts/route.ts` memanggil `/wp-json/wp/v2/posts` tanpa subpath `/home`, tidak memanggil `transformPost()` pada filter kategori/pencarian, dan `hooks/useExternalNews.ts` hanya memanggil OpenSID.
- **Solusi:** Menerapkan arsitektur Hybrid 3-Lapis di `lib/wordpress.ts`, `app/api/wp-posts/route.ts`, `app/api/external-news/route.ts`, `hooks/useExternalNews.ts`, `app/berita/page.tsx`, `app/berita/[slug]/page.tsx`, dan `components/berita/NewsSidebar.tsx`.
