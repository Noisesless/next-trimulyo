# Tech Stack & Inventaris Dependensi — Portal Resmi Kalurahan Trimulyo

## 1. Ringkasan Stack Utama
- **Framework:** Next.js `16.0.10` (App Router, Turbopack, React Compiler)
- **UI Runtime:** React `^19.2.0` & React DOM `^19.2.0`
- **Bahasa:** TypeScript `^5`
- **Styling & Animasi:** Tailwind CSS `^4`, `tw-animate-css` `^1.4.0`, `tailwindcss-animate` `^1.0.7`, `framer-motion` `^12.23.24`
- **Komponen UI & Ikon:** Radix UI Primitives (`@radix-ui/react-*`), `lucide-react` `^0.546.0`, `simple-icons` `^15.20.0`, `sonner` `^2.0.7`, `cmdk` `^1.1.1`, `vaul` `^1.1.2`
- **Visualisasi Data & Peta:** `recharts` `^2.15.4`, `leaflet` `^1.9.4`, `react-leaflet` `^5.0.0`, `openmeteo` `^1.2.2`
- **Form, Validasi & Auth/ORM:** `react-hook-form` `^7.65.0`, `zod` `^4.1.12`, `@prisma/client` `^6.18.0`, `next-auth` `^5.0.0-beta.29`

## 2. Daftar Dependensi Produksi (`dependencies` — 58 Paket)
| Paket | Versi | Kategori |
|---|---|---|
| `next` | `16.0.10` | Core Framework |
| `react`, `react-dom` | `^19.2.0` | UI Runtime |
| `@prisma/client` | `^6.18.0` | ORM Client |
| `next-auth` | `^5.0.0-beta.29` | Authentication |
| `lucide-react` | `^0.546.0` | Icon Library |
| `simple-icons` | `^15.20.0` | Brand Social Icons |
| `recharts` | `^2.15.4` | Data Visualization |
| `leaflet`, `react-leaflet`, `@types/leaflet` | `^1.9.4`, `^5.0.0`, `^1.9.21` | GIS & Interactive Maps |
| `openmeteo` | `^1.2.2` | Weather Forecast SDK |
| `framer-motion` | `^12.23.24` | UI Motion |
| `react-hook-form`, `@hookform/resolvers`, `zod` | `^7.65.0`, `^5.2.2`, `^4.1.12` | Forms & Schema Validation |
| `date-fns`, `date-fns-tz`, `react-day-picker` | `^4.1.0`, `^3.2.0`, `^9.11.1` | Date & Calendar Utilities |
| `clsx`, `tailwind-merge`, `class-variance-authority` | `^2.1.1`, `^3.3.1`, `^0.7.1` | Styling Utilities |
| `sonner`, `vaul`, `cmdk`, `input-otp`, `embla-carousel-react`, `react-resizable-panels`, `next-themes` | `^2.0.7`, `^1.1.2`, `^1.1.1`, `^1.4.2`, `^8.6.0`, `^3.0.6`, `^0.4.6` | Interactive UI Components |
| `@radix-ui/react-*` (26 paket) | `^1.x` / `^2.x` | Accessible UI Primitives |
| `bcryptjs`, `ws` | `^3.0.2`, `^8.18.3` | Security & WebSocket |

## 3. Daftar Dependensi Development (`devDependencies` — 26 Paket)
- **Compiler & Types:** `typescript` (`^5`), `babel-plugin-react-compiler` (`^1.0.0`), `@types/node` (`^20`), `@types/react` (`^19`), `@types/react-dom` (`^19`), `@types/sharp` (`^0.31.1`), `@types/ws` (`^8.18.1`), `tsx` (`^4.20.6`)
- **Styling & Assets:** `tailwindcss` (`^4`), `@tailwindcss/postcss` (`^4`), `tw-animate-css` (`^1.4.0`), `sharp` (`^0.34.5`), `baseline-browser-mapping` (`^2.10.0`)
- **Database CLI:** `prisma` (`^6.18.0`)
- **Linting & Formatting:** `eslint` (`^9.39.1`), `eslint-config-next` (`^16.0.1`), `@next/eslint-plugin-next` (`^16.0.1`), `@typescript-eslint/eslint-plugin` (`^8.46.2`), `@typescript-eslint/parser` (`^8.46.2`), `prettier` (`^3.6.2`), `prettier-plugin-tailwindcss` (`^0.7.1`), `@trivago/prettier-plugin-sort-imports` (`^6.0.0`), `eslint-config-prettier` (`^10.1.8`), `eslint-plugin-prettier` (`^5.5.4`), `eslint-plugin-import` (`^2.32.0`), `@eslint/eslintrc` (`^3`)
