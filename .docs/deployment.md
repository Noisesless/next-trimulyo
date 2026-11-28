# Panduan Deployment — Portal Resmi Kalurahan Trimulyo

## 1. Target & Topologi Deployment
- **Nama Aplikasi:** `trimulyo.sleman-desa.id`
- **Runtime:** Node.js `>=20` + PM2 (`ecosystem.config.js`) di belakang Reverse Proxy (Nginx / CloudPanel).
- **Port Produksi (`ecosystem.config.js` & `package.json`):** `5090` (`next start --port 5090`)
- **Port Development Default (`package.json`):** `5091` (atau `5093` bila dijalankan paralel)

## 2. Matriks Variabel Environment (Public-Safe — SP-032/SP-033)
> Jangan pernah menyimpan nilai rahasia produksi di repositori. Gunakan berkas `.env` lokal di server.

| Variabel | Sifat | Contoh / Default Public-Safe | Keterangan |
|---|---|---|---|
| `NODE_ENV` | Wajib (Prod) | `"production"` | Mode eksekusi Next.js |
| `PORT` | Opsional | `"5090"` (Prod) / `"5091"` (Dev) | Port HTTP server Node.js |
| `NEXT_PUBLIC_SITE_URL` | Wajib (Prod) | `"https://trimulyo.sleman-desa.id"` | URL kanonikal portal publik |
| `WORDPRESS_API_URL` | Opsional | `"https://trimulyosid.slemankab.go.id/home"` | Base URL WordPress Kalurahan Trimulyo |
| `WP_PROXY_URL` | Opsional | `""` | Opsional URL proxy/Worker untuk WordPress REST API |
| `WP_WEBHOOK_SECRET` | Opsional | `"<isi-di-env-server>"` | Token autentikasi untuk webhook `POST /api/wp-posts` |
| `OPENSID_API_URL` | Opsional | `"https://trimulyo.sleman-desa.id"` | Base URL API OpenSID Kalurahan Trimulyo |
| `DATABASE_URL` | Opsional | `"mysql://user:pass@127.0.0.1:3306/db_name"` | Koneksi MySQL Prisma (bila modul DB internal diaktifkan) |

## 3. Langkah Build & Go-Live
```bash
# 1. Instal dependensi & generate Prisma Client
npm install
npx prisma generate

# 2. (Opsional) Perbarui data artikel lokal dari ekspor XML WordPress
node scripts/import-wp-xml.js

# 3. Kompilasi build production
npm run build

# 4. Jalankan melalui PM2
pm2 start ecosystem.config.js
pm2 save
```

## 4. Prosedur Rollback
1. Kembalikan ke commit stabil sebelumnya: `git checkout <commit-hash>`
2. Jalankan `npm install && npx prisma generate && npm run build`
3. Reload instance PM2 tanpa downtime: `pm2 reload app`
