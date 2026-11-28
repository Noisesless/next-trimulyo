# Peta Route (Frontend & API) — Portal Resmi Kalurahan Trimulyo

## 1. Halaman Frontend Publik (`app/**/page.tsx`)

| Route Path | File Sumber | Deskripsi Halaman |
|---|---|---|
| `/` | `app/page.tsx`, `app/HomePageClient.tsx` | Beranda utama: Hero, Layanan Cepat, Pengumuman, Laporan Keuangan, Berita Utama & Terbaru, Agenda, Cuaca Trimulyo, Hari Libur, IDM, Statistik, dan SDGs. |
| `/berita` | `app/berita/page.tsx` | Daftar berita Kalurahan Trimulyo dengan pencarian, filter kategori, filter tag, filter arsip bulanan, pengurutan, dan pagination. |
| `/berita/[slug]` | `app/berita/[slug]/page.tsx` | Detail artikel berita lengkap dengan gambar utama, isi artikel, tombol bagikan, berita terkait, dan sidebar. |
| `/berita/external/[slug]` | `app/berita/external/[slug]/page.tsx` | Penampil artikel sumber eksternal. |
| `/pengumuman` | `app/pengumuman/page.tsx` | Portal pengumuman resmi Kalurahan Trimulyo yang terintegrasi secara dinamis dengan `/api/pengumuman` (dilengkapi filter kategori & pencarian). |
| `/kegiatan` | `app/kegiatan/page.tsx` | Portal agenda & kegiatan masyarakat Kalurahan Trimulyo yang terintegrasi secara dinamis dengan `/api/wp-posts`. |
| `/pemerintahan` | `app/pemerintahan/page.tsx` | Struktur pemerintahan dan daftar pamong Kalurahan Trimulyo. |
| `/profil`, `/profil/sejarah`, `/profil/struktur`, `/profil/visi-misi`, `/sejarah` | `app/profil/**/page.tsx`, `app/sejarah/page.tsx` | Profil kalurahan, sejarah, visi-misi, dan bagan struktur organisasi. |
| `/wilayah-administratif` | `app/wilayah-administratif/page.tsx` | Peta interaktif GIS dan daftar padukuhan, RW, serta RT di Kalurahan Trimulyo. |
| `/bpkal` | `app/bpkal/page.tsx` | Profil dan informasi Badan Permusyawaratan Kalurahan (BPKal) Trimulyo. |
| `/lkk` | `app/lkk/page.tsx` | Lembaga Kemasyarakatan Kalurahan (LPMKal, PKK, Karang Taruna, Posyandu). |
| `/keuangan` | `app/keuangan/page.tsx` | Transparansi APBKal (Pendapatan, Belanja, Pembiayaan) multi-tahun. |
| `/pembangunan` | `app/pembangunan/page.tsx` | Daftar dan progres fisik proyek pembangunan kalurahan. |
| `/bumdes` | `app/bumdes/page.tsx` | Informasi Badan Usaha Milik Kalurahan (BUMKal). |
| `/ppid` | `app/ppid/page.tsx` | Pejabat Pengelola Informasi dan Dokumentasi (daftar informasi publik & unduhan PDF). |
| `/idm` | `app/idm/page.tsx` | Dashboard Indeks Desa Mandiri (IDM) tahun 2021–2025. |
| `/sdgs` | `app/sdgs/page.tsx` | Dashboard 18 Tujuan Pembangunan Berkelanjutan (SDGs Desa). |
| `/komunitas`, `/komunitas/[id]` | `app/komunitas/**/page.tsx` | Direktori komunitas warga Kalurahan Trimulyo. |
| `/layanan-mandiri` | `app/layanan-mandiri/page.tsx` | Informasi dan akses layanan mandiri warga. |
| `/lapak` | `app/lapak/page.tsx` | **Redirect `307`** langsung ke marketplace resmi Padi Trimulyo (`https://paditrimulyo.com/`). |
| `/informasi`, `/informasi/perpustakaan` | `app/informasi/**/page.tsx` | Portal informasi publik dan Perpustakaan Kalurahan Trimulyo. |
| `/posyandu` | `app/posyandu/page.tsx` | Informasi layanan dan jadwal Posyandu. |
| `/skm` | `app/skm/page.tsx` | Survei Kepuasan Masyarakat (SKM) beserta tab formulir (`?tab=form`). |
| `/iot` | `app/iot/page.tsx` | Dashboard pemantauan sensor IoT lingkungan. |
| `/pengaduan` | `app/pengaduan/page.tsx` | Saluran pengaduan dan aspirasi masyarakat. |
| `/statistik` & `/statistik/[kategori]` | `app/statistik/**/page.tsx` | 27 halaman visualisasi statistik kependudukan (penduduk, umur, pendidikan, pekerjaan, agama, penyakit, stunting, bantuan, dll.). |
| `/manifest` | `app/manifest.ts` | Web App Manifest untuk fitur Progressive Web App (PWA). |
| `/offline` | `app/offline/page.tsx` | Halaman fallback saat perangkat luring. |

## 2. Route API (`/api/*`)
Lihat rincian parameter dan respons di [api-spec.md](./api-spec.md):
- Berita & Konten: `/api/wp-posts`, `/api/external-news`, `/api/opensid-berita`, `/api/berita/[id]`, `/api/pengumuman`, `/api/pengumuman/[id]`
- Pemerintahan & Layanan: `/api/pemerintah`, `/api/keuangan`, `/api/keuangan/unified`, `/api/pembangunan`, `/api/ppid`, `/api/peta`, `/api/wilayah`, `/api/idm`, `/api/sdgs`, `/api/sdgs/detail/[goal]`, `/api/posyandu`, `/api/komunitas`, `/api/skm-surveys`, `/api/lapak`, `/api/pengaduan`, `/api/sigantara`, `/api/kalurahan-stats`
- Telemetri & Utilitas: `/api/iot`, `/api/iot/stream`, `/api/iot/historical/[channelId]`, `/api/holidays`, `/api/validate-cache`
- Statistik (27 route): `/api/statistik/*`
