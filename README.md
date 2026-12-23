# NgekosSehat — IT Competition 2026 (HIMATIF POLINDRA)

> **Kenyang itu direncanakan, bukan pasrah tanggal tua.**  
> _Makan bener, dompet nggak meriang._ — Web app perencana gizi dan budget makan anak kost se-Indonesia dengan acuan harga pasar lokal Kabupaten Indramayu.  
> Repository GitHub: [Valvasas/NgekostSehat](https://github.com/Valvasas/NgekostSehat)

---

## Ringkasan Fitur & Status Terkini

Aplikasi **NgekosSehat** berjalan penuh end-to-end dengan **Dual-Mode Backend** (otomatis memakai **Supabase** ketika `.env` diisi, dan otomatis jatuh ke **penyimpanan lokal** berbasis `localStorage`/`sessionStorage` saat `.env` belum dikonfigurasi):

- **Identitas Brand & Tone of Voice (`docs/BRAND_IDENTITY.md`):**
  - Gaya bahasa **jenaka & kasual** khas anak kost se-Indonesia, bebas istilah teknis SRS/lomba di permukaan produk.
  - Ilustrasi dan desain grafis memakai **vektor SVG ringan** bergaya _Soft, Friendly & Sketchy_ (`src/components/illustrations.ts`) — tajam di semua resolusi tanpa gambar raster AI.
- **9 Halaman Multi-Page App (Vite + TypeScript Strict + Tailwind CSS v4):**
  - `index.html`: Landing page editorial (Hero Raka & rice cooker, Stigma Flip banner, 4 kartu cerita washi-tape + kalender robek, Bento 5 jurus, Split-Ticket Kalkulator Gizi 30 detik, tabel acuan harga pasar default Kab. Indramayu, 4 kartu karakter, dan animasi presentasi `cubic-bezier(0.23, 1, 0.32, 1)`).
  - `onboarding.html`: 3 slide cerita interaktif dengan dukungan navigasi keyboard (`ArrowLeft`/`ArrowRight`).
  - `masuk.html`: Autentikasi nyata (validasi email terdaftar, password cocok, meter kekuatan sandi, `Ingat sesi saya`, error shake) + akses cepat **Mahasiswa** & **Admin Demo**.
  - `profil-gizi.html` & `hasil.html`: Form profil gizi/kota/budget dengan layout 2 kolom desktop + hasil IMT Kemenkes RI (penanda rentang), BMR, dan TDEE dengan animasi angka (`animateNumber`).
  - `beranda.html`: Workspace 2 kolom (`AppShell`) untuk racik paket 3× makan, filter **Alat Masak di Kost** (`Cuma Rice Cooker`, `Panci Listrik`, `Tanpa Alat`) & **Pantangan Makan** (`Tanpa Pedas`, `Tanpa Seafood`, `Ramah Maag`), **Skor Isi Piringku (Kemenkes RI)** dengan bar makro Karbo/Protein/Lemak, **Daftar Belanja Pasar Otomatis**, Detail Resep + Timer Masak, Ganti Menu (dengan pencarian), Target Minum 8 Gelas, Panduan Si Nasi, dan State Mode Kepepet.
  - `dashboard.html`: KPI animasi, grafik **Chart.js** 7 hari dengan **garis Target horizontal putus-putus** (toggle Kalori/Rupiah), pencatatan manual, checklist 3 slot makan harian, dan modal **Rapor 90 Piring** dengan unduh PNG.
  - `lokasi.html`: Tab terpadu **Warung & Pasar Lokal** (6 kota, 14 lokasi, tombol salin alamat, form kontribusi `pending`) dan **Patokan Harga Pangan Indramayu** (24 komoditas, tombol **Lapor Harga** crowdsourcing dengan simulasi dampak menu otomatis via `#harga-pangan`).
  - `admin.html`: **Meja Kurasi & Verifikasi** dengan _role guard_ (`role = 'admin'`), moderasi warung `pending` → `approved`, **Antrean Laporan Harga Mahasiswa** (`Setujui & Kalibrasi` otomatis mengupdate harga seluruh menu terkait), CRUD + simulasi _what-if_ harga pangan Indramayu, verifikasi katalog menu, dan tombol **Reset Data Demo Awal**.
  - **PWA Installable & Mode Offline (`public/manifest.webmanifest`, `public/sw.js`, `src/lib/pwa.ts`):** Siap dipasang ke layar utama HP dan tetap membuka resep, daftar belanja, serta 8 foto makanan WebP saat sinyal pasar lemah.
- **Panduan Presentasi Juri (`docs/PANDUAN_PRESENTASI_TEKNIS.md`):** Ringkasan arsitektur 4 lapis, 5 algoritma inti, dan skenario demo live 2 menit.
- **Audit Anti-Slop (`docs/ANTI_SLOP_AUDIT.md`):**
  - Menghilangkan klise AI slop (accent warna 1 kata pada H1, emoji/glyph panah/bintang mentah sebagai ikon, spam badge di setiap kartu, header pill redundan).
  - Tipografi dibatasi tepat 2 keluarga lokal via `@fontsource` (`Plus Jakarta Sans Variable` + `Caveat 700`) dengan `tabular-nums`.
  - Seluruh transisi interaktif `<200ms` ease-out, `:active scale(0.97)`, dan menghormati `prefers-reduced-motion: reduce`.
- **Database, RLS & Patokan Harga Indramayu:**
  - Migration SQL `001`–`003` (`cities`, `menus`, `places`, `user_logs`, `profiles` dengan `role` + trigger anti-eskalasi, `food_prices`, dan helper `public.is_admin()`).
  - 6 kota mahasiswa (`Indramayu ×1`, `Yogyakarta ×0.95`, `Cirebon ×1.02`, `Semarang ×1.05`, `Bandung ×1.1`, `Jakarta ×1.3`), 24 patokan harga bahan pangan pokok Kab. Indramayu, 42 menu katalog (dengan foto makanan WebP nyata di `public/photos/`), dan 14 lokasi (12 `approved` + 2 `pending`).

---

## Cara Menjalankan Proyek

### 1. Prasyarat

- **Node.js 22+** dan **npm**
- (Opsional untuk Supabase penuh) Docker + Supabase CLI

### 2. Instalasi & Verifikasi Lokal

```bash
npm install
cp .env.example .env
npm run format
npm run lint
npm test
npm run build
npm run dev
```

Perintah utama:

- `npm run dev` — Jalankan server pengembangan Vite (MPA 9 halaman).
- `npm test` — Jalankan seluruh unit test (`gizi`, `budget`, `menu`, `isiPiringkuAndFilter`, `pricingCalibration`, `localStore`, `authAndAdmin`) dan tes integrasi RLS Postgres (`@electric-sql/pglite`).
- `npm run lint` — Cek aturan TypeScript & batas arsitektur murni `src/services/`.
- `npm run format` — Cek kerapian format Prettier.
- `npm run build` — Typecheck + bundle produksi seluruh 9 halaman ke `dist/`.

---

## Kredensial Demo & Penguji (Mode Lokal)

| Peran                      | Email                         | Password               | Akses                                                             |
| :------------------------- | :---------------------------- | :--------------------- | :---------------------------------------------------------------- |
| **Mahasiswa**              | `raka@ngekossehat.id`         | `NgekosRaka2026!`      | Racik paket, profil gizi, dashboard, usul warung & lapor harga    |
| **Mahasiswa (alias juri)** | `juri.demo@ngekossehat.local` | `NgekosSehatDemo2026!` | Sama dengan akun mahasiswa di atas                                |
| **Admin Verifikator**      | `admin@ngekossehat.id`        | `AdminNgekos2026!`     | Moderasi warung, antrean laporan harga, kalibrasi 24 bahan & menu |

> **Catatan Keamanan:** Jangan pernah menyimpan `SUPABASE_SERVICE_ROLE_KEY` di repository Git atau kode client (`src/`). Untuk environment Supabase staging, buat akun demo via `npm run seed:demo` setelah mengisi `.env`.

---

## Struktur Folder

```text
ngekossehat/
├─ index.html              # Landing + kalkulator gizi live tanpa daftar
├─ masuk.html              # Masuk / Daftar nyata + akses demo Mahasiswa & Admin
├─ onboarding.html         # 3 slide cerita (navigasi keyboard)
├─ profil-gizi.html        # Form data tubuh, aktivitas, budget, kota & preferensi kost
├─ hasil.html              # Hasil IMT, BMR, TDEE, target kalori & budget
├─ beranda.html            # Racik paket 3x makan, filter alat/pantangan, Isi Piringku, belanja WA
├─ dashboard.html          # KPI animasi + Chart.js target line + Catat Manual + Rapor 90 Piring
├─ lokasi.html             # Direktori 14 warung (6 kota) + 24 harga pangan & Lapor Harga
├─ admin.html              # Moderasi warung, antrean laporan harga, kalibrasi otomatis & verifikasi menu
├─ public/
│  ├─ favicon.svg          # Ikon vektor Si Nasi
│  ├─ manifest.webmanifest # Metadata PWA installable
│  ├─ sw.js                # Service worker offline ringan (Network-First + Stale-While-Revalidate)
│  ├─ icons/               # Ikon PNG PWA 192×192 & 512×512
│  └─ photos/              # 8 foto makanan asli WebP terkompresi
├─ docs/                   # PANDUAN_PRESENTASI_TEKNIS.md, BRAND_IDENTITY.md, ANTI_SLOP_AUDIT.md
├─ supabase/
│  ├─ migrations/          # SQL 001 (schema), 002 (RLS), 003 (food_prices & admin)
│  └─ seed.sql             # Data seed awal Supabase
├─ src/
│  ├─ content/copy.ts      # Pusat copywriting & narasi Gang Mangga
│  ├─ lib/                 # pwa.ts, preferences.ts, foodPhotos.ts, hydration.ts, motion.ts, dll.
│  ├─ services/            # gizi.ts, budget.ts, menu.ts, kostFilter.ts, isiPiringku.ts, pricing.ts (100% murni)
│  ├─ api/                 # auth, admin, foodPrices, menus, profile, logs, places, localStore
│  ├─ components/          # appShell, mealCard, confirmDialog, guidedTour, illustrations, dll.
│  ├─ pages/               # Satu entrypoint TS per file .html
│  └─ styles/main.css      # Tailwind v4 @theme + design tokens + keyframe animasi
└─ tests/                  # Unit test Vitest + tes RLS Postgres (PGlite)
```

---

## Sumber & Status Data Harga Pangan Indramayu

- Harga referensi bahan pokok utama (beras medium, telur ayam ras, daging ayam ras, minyakita, bawang merah, bawang putih, cabai) mengacu pada laporan pantauan harga pasar lokal Kabupaten Indramayu (Kec. Terisi, Kertasemaya, Krangkeng & estimasi pasar lokal 2025–2026) yang ditampilkan transparan di kolom **Sumber & Catatan** pada halaman `lokasi.html#harga-pangan` dan `admin.html`.
- Mahasiswa dapat melaporkan perubahan harga pasar melalui tombol **Lapor Harga**; setelah disetujui admin di `admin.html`, harga komoditas dan seluruh harga menu terkait otomatis terkalibrasi ulang secara relasional.
