# Design System & Visual DNA — Portal Resmi Kalurahan Trimulyo

## 1. Identitas Visual & Palet Warna (`app/globals.css`)
Portal Kalurahan Trimulyo mengusung tema warna **Crimson / Red Heritage** dengan latar halaman biru-putih terang yang bersih dan kontras tinggi untuk keterbacaan layanan publik.

| Token CSS | Nilai Hex | Peruntukan Visual |
|---|---|---|
| `--background` | `#f2f6ff` | Latar dasar halaman utama |
| `--card` / `--popover` | `#ffffff` | Permukaan kartu, panel, dan toast |
| `--foreground` / `--card-foreground` | `#000000` | Teks utama kontras tinggi |
| `--primary` | `#dd2d4a` | Warna utama brand (Header navigasi, tombol utama, badge aktif) |
| `--primary-foreground` | `#ffffff` | Teks di atas warna `--primary` |
| `--secondary` | `#f26a8d` | Warna sekunder (Overlay hero, aksen kartu, hover) |
| `--secondary-foreground` | `#ffffff` | Teks di atas warna `--secondary` |
| `--accent` | `#880d1e` | Warna aksen merah tua (Top bar, Footer, tombol CTA gelap) |
| `--accent-foreground` | `#ffffff` | Teks di atas warna `--accent` |
| `--muted` | `#f3f4f6` | Permukaan elemen sekunder/skeleton |
| `--muted-foreground` | `#6b7280` | Teks meta, tanggal, dan keterangan pendukung |
| `--border` | `#e2e8f0` | Garis batas kartu dan input |
| `--input` | `#f1f5f9` | Latar belakang kolom input dan tombol ghost hover |
| `--destructive` | `#c1121f` | Status error / prioritas tinggi |
| `--village-success` | `#22c55e` | Indikator sukses / tren positif |
| `--village-warning` | `#fbbf24` | Indikator peringatan |
| `--village-info` | `#39a2cf` | Indikator informasi |

## 2. Tipografi & Ikonografi
- **Font Sans Utama:** `Geist` (`--font-geist-sans`) via `next/font/google`
- **Font Monospace:** `Geist Mono` (`--font-geist-mono`) untuk angka, kode wilayah, dan telemetri
- **Ikonografi:** `lucide-react` untuk seluruh ikon UI sistem dan `simple-icons` khusus untuk logo merek media sosial di Footer.
- **Logo Resmi:** `/images/logo.webp` (`components/ui/custom/Logo.tsx`), ditampilkan utuh (`object-contain`) tanpa border atau dekorasi tambahan.

## 3. Geometri, Radius & Responsivitas
- **Radius Dasar (`--radius`):** `0.625rem` (`10px`), dengan turunan `--radius-sm`, `--radius-md`, `--radius-lg`, dan `--radius-xl`.
- **Grid & Breakpoints:** Mengikuti skala 8pt (`p-4`, `gap-4`, `gap-6`, `py-8`) dengan dukungan penuh tampilan mobile Android (`360px`–`412px`, dilengkapi `MobileNavigation` `h-16` di bagian bawah) dan desktop (`1366×768` hingga layar lebar).
