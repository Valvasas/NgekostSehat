# NgekosSehat — IT Competition 2026 (HIMATIF POLINDRA)

> **Kenyang itu direncanakan, bukan kebetulan.**  
> Web app _mobile-first_ untuk anak kost: menghitung kebutuhan gizi (IMT, BMR, TDEE), lalu meracik menu harian yang benar-benar muat di budget dengan konteks lokal Indramayu.

---

## Status Pengerjaan Saat Ini

Aplikasi **NgekosSehat** sudah aktif berjalan penuh end-to-end dengan **Dual-Mode Backend** (otomatis memakai **Supabase** ketika `.env` diisi, dan otomatis jatuh ke **Mode Demo Lokal** berbasis `localStorage` saat `.env` belum dikonfigurasi):

- **Fase 0 — Fondasi:** Vite + TypeScript strict (MPA 8 halaman HTML), Tailwind CSS v4 (`@tailwindcss/vite`), font lokal `@fontsource`, ESLint + Prettier, struktur tim.
- **Fase 1 — Design System & Komponen:** Token Figma (`docs/DESIGN_TOKENS.md`), CSS `@theme` di `src/styles/main.css`, copywriting terpusat (`src/content/copy.ts`), helper DOM bebas XSS (`src/lib/dom.ts`), ilustrasi SVG karakter (`src/components/illustrations.ts`), dan seluruh komponen dasar aksesibel.
- **Fase 2 — Logika Inti + Unit Test:** Fungsi murni `gizi.ts`, `budget.ts`, dan `menu.ts` (`buildDailyPlan` + `listAlternativeMenusForSlot`) beserta unit test Vitest.
- **Fase 3 — Backend Supabase & RLS:** SQL migrations (`cities`, `menus`, `places`, `user_logs`, `profiles`), RLS di semua tabel, 33 data menu contoh (`verified = false`, `source = 'sample'`), lapisan `src/api/`, script akun demo juri, dan tes integrasi RLS menggunakan Postgres (`@electric-sql/pglite`).
- **Fase 4 & Bonus — Web App Lengkap:**
  - `index.html`: Landing desktop/mobile + kalkulator gizi tanpa daftar.
  - `onboarding.html`: 3 slide cerita interaktif (dapat dilewati).
  - `masuk.html`: Auth tab Masuk/Daftar + **1-klik Akun Demo Juri**.
  - `profil-gizi.html` & `hasil.html`: Form profil gizi/kota/budget + hasil IMT Kemenkes, BMR, TDEE.
  - `beranda.html`: Racik paket 3x makan, Detail Resep sheet, Ganti Menu sheet, Tandai Dimakan + Toast `Batal`, dan State Budget Terlalu Rendah (Mi Kriting vs Si Nasi).
  - `dashboard.html`: KPI budget & piring, grafik interaktif **Chart.js** 7 hari, riwayat makan, dan modal **Rapor 90 Piring** dengan fitur unduh PNG.
  - `lokasi.html`: Direktori warung/pasar, penjelasan indeks kota, form kontribusi (`pending`), dan konfirmasi Bu Tini.

---

## Cara Menjalankan Proyek

### 1. Prasyarat

- **Node.js 22+** dan **npm**
- (Opsional untuk menjalankan Supabase lokal secara penuh) Docker + Supabase CLI

### 2. Instalasi & Verifikasi Lokal

```bash
npm install
cp .env.example .env
npm test
npm run build
```

Perintah pengembangan harian:

- `npm run dev` — Jalankan server pengembangan Vite (MPA).
- `npm test` — Jalankan seluruh unit test (`gizi`, `budget`, `menu`) dan tes RLS Postgres (`pglite`).
- `npm run lint` — Cek aturan TypeScript & batas arsitektur `services/` / `pages/`.
- `npm run format` — Cek kerapian format Prettier.
- `npm run build` — Cek typecheck (`tsc --noEmit`) + bundle produksi seluruh 8 halaman ke `dist/`.

---

## Arsitektur & Struktur Folder

Aturan utama agar kode mudah dibaca pemula dan aman dikerjakan 3 orang tanpa konflik:

```text
ngekossehat/
├─ index.html              # Landing + kalkulator gizi tanpa daftar
├─ masuk.html              # Masuk / Daftar + Login Demo Juri
├─ onboarding.html         # 3 slide cerita (bisa dilewati)
├─ profil-gizi.html        # Form data tubuh, aktivitas, budget & kota
├─ hasil.html              # Hasil IMT, BMR, TDEE, target kalori & budget
├─ beranda.html            # Racik paket 3x makan harian + detail resep + ganti menu
├─ dashboard.html          # Jurnal harian + grafik Chart.js
├─ lokasi.html             # Daftar warung/pasar + form kontribusi
├─ docs/                   # PROMPT, DESIGN_TOKENS.md, DECISIONS.md, design/
├─ supabase/
│  ├─ config.toml          # Konfigurasi Supabase CLI lokal
│  ├─ migrations/          # SQL skema tabel + CHECK + RLS policies
│  └─ seed.sql             # Data contoh awal (verified = false, source = 'sample')
├─ scripts/
│  └─ create-demo-user.mjs # Script lokal membuat akun demo juri
├─ src/
│  ├─ content/copy.ts      # SEMUA teks UI & cerita (mudah diganti ke basa Dermayu)
│  ├─ lib/                 # supabase.ts, dom.ts (anti-XSS), format.ts
│  ├─ services/            # gizi.ts, budget.ts, menu.ts (100% FUNGSI MURNI)
│  ├─ api/                 # auth.ts, menus.ts, profile.ts, logs.ts, places.ts
│  ├─ types/               # db.ts (skema DB), domain.ts (model aplikasi)
│  ├─ components/          # Komponen UI reusable berbasis tokens Figma
│  ├─ pages/               # Satu entrypoint per file .html
│  └─ styles/main.css      # Tailwind v4 @theme + utility gaya Sketchy
└─ tests/                  # Unit test Vitest + tes RLS Postgres
```

---

## Pembagian Tugas Tim (3 Orang)

1. **Orang 1 — Jei (Arsitektur, Logika Inti, & Backend Supabase)**
   - Mengelola `src/services/`, `src/api/`, `supabase/migrations/`, dan `tests/`.
   - Mengoordinasikan survei harga lapangan Pasar Lohbener untuk memverifikasi `seed.sql`.
   - Mengerjakan alur inti `beranda.html` (Racik Paket, Detail Resep, Ganti Menu, State Budget Rendah).
2. **Orang 2 — Teman A (UI, Landing Page, & Onboarding)**
   - Mengelola `src/content/copy.ts` (termasuk dialog karakter & penyesuaian basa Dermayu) dan `src/components/`.
   - Mengerjakan `index.html` (Landing + Kalkulator tanpa akun), `onboarding.html` (3 slide cerita), dan `masuk.html` (Auth + tombol Demo Juri).
3. **Orang 3 — Teman B (Profil Gizi, Dashboard Grafik, & Lokasi)**
   - Mengelola integrasi input validasi form dan grafik `Chart.js`.
   - Mengerjakan `profil-gizi.html`, `hasil.html`, `dashboard.html` (jurnal makan + grafik mingguan), dan `lokasi.html` (daftar warung & form kontribusi).

---

## Bagian Khusus Juri IT Competition 2026

> ⚠️ **Catatan Keamanan:** Jangan pernah menyimpan `SUPABASE_SERVICE_ROLE_KEY` di repository Git atau di kode client (`src/`). Akun demo dibuat lewat script lokal yang membaca `.env`.

### Cara Menyiapkan Akun Demo Juri (di Lingkungan Supabase Lokal / Staging)

1. Isi `.env` dengan `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, dan `SUPABASE_SERVICE_ROLE_KEY` proyek Supabase Anda (atau jalankan `supabase start`).
2. Pastikan migrasi dan seed sudah dijalankan (`supabase db reset`).
3. Jalankan script pembuat akun demo:
   ```bash
   npm run seed:demo
   ```
4. Kredensial default untuk juri (bisa diubah di `.env`):
   - **Email:** `juri.demo@ngekossehat.local`
   - **Password:** `NgekosSehatDemo2026!`
   - Di halaman `masuk.html` (Fase 4), tombol **"Masuk sebagai Akun Demo"** akan mengisi/masuk otomatis dengan profil **Raka Pratama** (Indramayu, budget Rp750.000/bulan) beserta riwayat makan 7 hari terakhir.

---

## Panduan Mengganti Data Sample dengan Data Survei Asli (Pasar Lohbener)

Seluruh menu di `supabase/seed.sql` saat ini bertanda `verified = false` dan `source = 'sample'`. Data tersebut **bukan** klaim harga asli Pasar Lohbener, melainkan contoh awal untuk pengujian algoritma.

Langkah pembaruan setelah survei lapangan selesai:

1. Catat harga bahan/porsi asli di warung & pasar sekitar Indramayu (mis. Pasar Lohbener, Warteg sekitar POLINDRA), lengkap dengan tanggal survei.
2. Buat file migration SQL baru di `supabase/migrations/` (misalnya `20260115000003_verified_indramayu_menus.sql`) atau perbarui `supabase/seed.sql` dengan:
   - Nilai `price_idr`, `ingredients` (rincian harga bahan), dan `kcal`/`protein_g` yang sudah dicek ulang (acu pada TKPI / Tabel Komposisi Pangan Indonesia).
   - Ubah `verified = true` dan isi `source = 'survei_tim_lohbener_YYYYMMDD'` (contoh: `'survei_tim_lohbener_20260510'`).
3. Untuk tempat makan (`places`), verifikasi alamat dan jam buka asli, lalu ubah `status = 'approved'` lewat Supabase Dashboard (atau migration SQL).
4. Di UI (`mealCard.ts` dan `badge.ts`), badge **"Data contoh"** otomatis hilang ketika `verified === true`, dan badge **"Terverifikasi"** muncul pada tempat yang `status === 'approved'`.
