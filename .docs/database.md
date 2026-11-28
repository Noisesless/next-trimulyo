# Skema Database & Penyimpanan Data — Portal Resmi Kalurahan Trimulyo

## 1. Arsitektur Penyimpanan Aktif
Pada mode operasional portal publik saat ini, aplikasi berjalan secara **stateless / hybrid aggregator** tanpa ketergantungan wajib pada koneksi MySQL runtime untuk pembacaan konten publik:
1. **Penyimpanan Artikel & Arsip Lokal (`data/wp-posts.json`):**
   - Menyimpan **437 artikel** hasil ekstraksi WXR WordPress (`public/kalurahantrimulyo.WordPress.2026-04-07.xml` via `scripts/import-wp-xml.js`) serta artikel terbaru November 2026.
   - Struktur record JSON:
     ```json
     {
       "id": 2304,
       "title": "Kalurahan Trimulyo Gelar Sidang Penetapan Raperkal tentang RKPKal Tahun Anggaran 2027",
       "slug": "kalurahan-trimulyo-gelar-sidang-penetapan-raperkal-tentang-rkpkal-tahun-anggaran-2027",
       "date": "2026-11-26T02:15:46.000Z",
       "modified": "2026-11-26T02:15:46.000Z",
       "content": "<p>...</p>",
       "excerpt": "Trimulyo – Pemerintah Kalurahan Trimulyo...",
       "featuredImage": "https://trimulyosid.slemankab.go.id/wp-content/uploads/sites/71/2026/11/Sidang-RKPKal-2027.jpeg",
       "featuredImageAlt": "...",
       "categories": [{ "id": 2, "name": "Berita", "slug": "berita" }],
       "tags": [],
       "author": { "id": 70, "name": "trimulyo", "avatar": null },
       "link": "https://trimulyosid.slemankab.go.id/home/...",
       "status": "publish",
       "readingTime": 2
     }
     ```
2. **Penyimpanan Snapshot IDM (`data/idm-data.json`):**
   - Menyimpan data historis Indeks Desa Mandiri (IKS, IKE, IKL, skor komposit, dan rincian indikator per baris) sebagai cadangan instan bila API Kemendesa mengalami gangguan.

---

## 2. Skema Prisma ORM (`prisma/schema.prisma`)
Disiapkan untuk modul manajemen internal menggunakan provider **MySQL** (`DATABASE_URL`).

### Daftar Enum Utama
- `PeranPengguna`: `ADMIN`, `STAFF`, `WARGA`, `PENGUNJUNG`
- `Status`: `DRAFT`, `PUBLISHED`, `ARCHIVED`
- `Prioritas`: `RENDAH`, `NORMAL`, `TINGGI`, `PENTING`
- `JenisLayanan`: `KK`, `KTP`, `KELAHIRAN`, `KEMATIAN`, `SURAT_DOMISILI`, `SURAT_USAHA`, `SURAT_PENGANTAR`
- `StatusPermohonan`, `StatusProyek`, `KategoriKegiatan`, `StatusPengaduan`, `JenisLokasi`, `JenisNotifikasi`, `StatusRelawan`, `StatusCrowdfunding`, `StatusAPBDes`, `StatusKegiatan`

### Daftar Model Prisma (22 Model)
| Model | Tabel (`@@map`) | Fungsi Utama | Relasi Kunci |
|---|---|---|---|
| `Pengguna` | `pengguna` | Akun pengguna, pamong, dan warga | `berita`, `pengumuman`, `permohonanLayanan`, `kegiatan`, `pengaduan` |
| `Berita` | `berita` | Artikel berita internal kalurahan | `penulisId` → `Pengguna.id` |
| `Pengumuman` | `pengumuman` | Pengumuman resmi berprioritas | `penulisId` → `Pengguna.id` |
| `LayananPermohonan` | `layanan_permohonan` | Pengajuan surat & administrasi warga | `pemohonId` → `Pengguna.id` |
| `APBDes` & `APBDesRincian` | `apbdes`, `apbdes_rincian` | Rekapitulasi anggaran tahunan & rincian bidang | `apbdesId` → `APBDes.id` (Cascade) |
| `Proyek` & `ProyekGaleri` | `proyek`, `proyek_galeri` | Monitoring proyek fisik & foto progres | `proyekId` → `Proyek.id` (Cascade) |
| `Kegiatan` | `kegiatan` | Jadwal agenda kemasyarakatan | `penyelenggaraId` → `Pengguna.id` |
| `SDGsProgress` & `Program` | `sdgs_progress`, `program` | Capaian 18 tujuan SDGs & program kerja | `tujuanKe` (`@unique`) |
| `LokasiInteraktif` | `lokasi_interaktif` | Titik fasilitas umum & wisata pada peta | Koordinat `latitude`, `longitude` |
| `CommunityPoll`, `PollingPilihan`, `PollingSuara` | `community_poll`, `polling_pilihan`, `polling_suara` | Jajak pendapat warga | `pollId`, `pilihanId`, `penggunaId` |
| `LiveStatistics`, `EmergencyAlert`, `WeatherData` | `live_statistics`, `emergency_alert`, `weather_data` | Cache metrik statistik, peringatan dini, dan cuaca | - |
| `Notifikasi` & `NotifikasiUser` | `notifikasi`, `notifikasi_user` | Distribusi notifikasi sistem ke pengguna | `notifikasiId`, `penggunaId` |
| `Relawan`, `Crowdfunding`, `CrowdfundKontribusi` | `relawan`, `crowdfunding`, `crowdfund_kontribusi` | Partisipasi sosial & donasi program desa | `penggunaId`, `crowdfundingId` |
| `Pengaduan`, `Media`, `Konfigurasi` | `pengaduan`, `media`, `konfigurasi` | Aspirasi warga, pustaka unggahan, dan pengaturan | `pelaporId` → `Pengguna.id` |
