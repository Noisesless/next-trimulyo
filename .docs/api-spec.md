# Spesifikasi API — Portal Resmi Kalurahan Trimulyo

Seluruh endpoint berada di bawah `/api/*` dan mengembalikan JSON terstandarisasi melalui `lib/api-response.ts` atau payload proxy OpenSID.

## 1. Berita & Pengumuman

| Endpoint | Method | Parameter Query / Body | Sumber Data & Perilaku |
|---|---|---|---|
| `/api/wp-posts` | `GET` | `page`, `per_page`, `category` (default/filter `berita`), `tag`, `archive` (`YYYY-MM`), `search`, `action=detail&slug=...`, `action=categories\|tags\|archives` | **Engine Hybrid 3-Lapis (`lib/wordpress.ts`)**: Live WP (`<WORDPRESS_API_URL>/wp-json/wp/v2/posts`) → `data/wp-posts.json` (437 artikel) → OpenSID Fallback. (`dynamic = "force-dynamic"`). |
| `/api/wp-posts` | `POST` | Header `x-wp-webhook-secret` / `Authorization: Bearer <WP_WEBHOOK_SECRET>`, Body JSON artikel WP | Endpoint sinkronisasi webhook outbound dari WordPress Admin untuk memperbarui `data/wp-posts.json`. |
| `/api/external-news` | `GET` | `page` / `halaman`, `limit`, `category`, `search`, `slug` | Mengembalikan daftar atau detail berita dari engine hybrid `lib/wordpress.ts` dengan format kompatibel beranda & halaman berita. |
| `/api/opensid-berita` | `GET` | `limit` | Proxy langsung ke `https://trimulyo.sleman-desa.id/internal_api/arsip`. |
| `/api/pengumuman` | `GET` | `page`, `limit` | Mengambil daftar pengumuman kalurahan. |
| `/api/pengumuman/[id]` | `GET` | Path param `id` | Detail pengumuman berdasarkan ID. |

## 2. Pemerintahan, Transparansi & Layanan Publik

| Endpoint | Method | Parameter Query | Sumber Data & Perilaku |
|---|---|---|---|
| `/api/pemerintah` | `GET` | - | Data pamong/aparatur Kalurahan Trimulyo dari OpenSID (`/internal_api/pemerintah`). |
| `/api/keuangan` | `GET` | `tahun` | Data realisasi APBKal dari OpenSID (`/internal_api/keuangan`). |
| `/api/keuangan/unified` | `GET` | `tahun` | Ringkasan terpadu pendapatan, belanja, dan pembiayaan APBKal. |
| `/api/pembangunan` | `GET` | `tahun`, `page` | Daftar proyek pembangunan infrastruktur kalurahan (`/internal_api/pembangunan`). |
| `/api/ppid` | `GET` | `kategori`, `tahun` | Daftar dokumen informasi publik PPID beserta tautan unduhan & sampul PDF fallback. |
| `/api/peta` | `GET` | - | Data spasial GIS batas wilayah, dusun, RT/RW, dan koordinat kantor Kalurahan Trimulyo (`-7.6820418, 110.3574718`). |
| `/api/wilayah` | `GET` | - | Data wilayah administratif padukuhan, RW, dan RT (`/internal_api/wilayah`). |
| `/api/idm` | `GET` | `year` (`2021`–`2025`) | Data Indeks Desa Mandiri Kalurahan Trimulyo (kode lokasi `3404132005`) dengan fallback `data/idm-data.json`. |
| `/api/sdgs` | `GET` | `location_code` (`3404132005`) | Skor total dan 18 tujuan SDGs Desa dari Kemendesa API. |
| `/api/sdgs/detail/[goal]` | `GET` | Path param `goal` (`1`–`18`) | Detail indikator masing-masing tujuan SDGs Desa. |
| `/api/posyandu` | `GET` | - | Data layanan dan kegiatan Posyandu Kalurahan Trimulyo. |
| `/api/komunitas` | `GET` | - | Data komunitas dan kegiatan warga Kalurahan Trimulyo. |
| `/api/skm-surveys` | `GET` | - | Data Survei Kepuasan Masyarakat (SKM) Kalurahan Trimulyo. |
| `/api/lapak` | `GET` | - | Proxy produk & kategori UMKM (`/internal_api/lapak/*`); route halaman `/lapak` melakukan redirect `307` ke `https://paditrimulyo.com/`. |
| `/api/iot` & `/api/iot/stream` | `GET` | `channelId` | Data telemetri sensor IoT dan stream pembacaan ThingSpeak. |
| `/api/holidays` | `GET` | `limit` | Daftar hari libur nasional dan peringatan mendatang. |
| `/api/validate-cache` | `GET` | - | Pemeriksaan versi cache aplikasi berdasarkan `LAST_MODIFIED`. |

## 3. Endpoint Statistik Kependudukan (27 Kategori — `/api/statistik/*`)
Seluruh endpoint di bawah `/api/statistik/[kategori]` melakukan proxy terstandarisasi ke `https://trimulyo.sleman-desa.id/internal_api/statistik/[id]`:
- Demografi: `penduduk`, `umur`, `kelompok-usia`, `hubungan-dalam-kk`, `kewarganegaraan`, `etnis`, `kelas-sosial`, `perkawinan`, `buku-nikah`, `kepemilikan-kia`, `ktp-elektronik`, `kepemilikan-akta-kematian`, `dpt`.
- Pendidikan & Pekerjaan: `pendidikan`, `pendidikan-ditempuh`, `pekerjaan`.
- Kesehatan & KB: `penyakit`, `stunting`, `hamil`, `kontrasepsi-kb`, `disabilitas`, `bpjs`, `bpjs-ketenagakerjaan`.
- Sosial & Agama: `agama`, `bdt`, `penerima-bantuan-penduduk`, `penerima-bantuan-keluarga`.
