# NgekosSehat — IT Competition 2026 (HIMATIF POLINDRA)

> **Kenyang itu direncanakan, bukan pasrah tanggal tua.**  
> _Makan bener, dompet nggak meriang._ — Web app perencana gizi dan budget makan anak kost se-Indonesia dengan acuan harga pasar lokal Kabupaten Indramayu.  
> Repository GitHub: [Valvasas/NgekostSehat](https://github.com/Valvasas/NgekostSehat)

---

## Ringkasan Fitur & Status Terkini

Aplikasi **NgekosSehat** berjalan penuh end-to-end dengan **Dual-Mode Backend** (otomatis memakai **Supabase** ketika `.env` diisi, dan otomatis jatuh ke **penyimpanan lokal** berbasis `localStorage`/`sessionStorage` saat `.env` belum dikonfigurasi):

- **Identitas Brand, Tone of Voice & 9 Ilustrasi Editorial (`docs/BRAND_IDENTITY.md`):**
  - Gaya bahasa **jenaka & kasual** khas anak kost se-Indonesia, bebas istilah teknis SRS/lomba di permukaan produk.
  - **9 ilustrasi editorial hand-drawn** (WebP ringan di `public/illustrations/`) untuk Hero, 4 karakter (_Raka_, _Si Nasi_, _Bu Tini_, _Mi Kriting_), dan 4 bab cerita _30 Hari, 90 Piring_.
- **9 Halaman Multi-Page App (Vite + TypeScript Strict + Tailwind CSS v4):**
  - `index.html`: Landing page editorial (Hero Raka & rice cooker, Stigma Flip banner, 4 kartu cerita washi-tape + kalender robek, Bento 5 jurus, Split-Ticket Kalkulator Gizi 30 detik, tabel acuan harga pasar default Kab. Indramayu, 4 kartu karakter, dan animasi presentasi `cubic-bezier(0.23, 1, 0.32, 1)`).
  - `onboarding.html`: 3 slide cerita interaktif dengan dukungan navigasi keyboard (`ArrowLeft`/`ArrowRight`).
  - `masuk.html`: Autentikasi nyata (validasi email terdaftar, password cocok, meter kekuatan sandi, `Ingat sesi saya`, error shake) + akses cepat **Mahasiswa** & **Admin Demo**.
  - `profil-gizi.html` & `hasil.html`: Form profil gizi/kota/budget dengan layout 2 kolom desktop + hasil IMT Kemenkes RI (penanda rentang), BMR, dan TDEE dengan animasi angka (`animateNumber`).
  - `beranda.html`: Workspace 2 kolom (`AppShell`) untuk racik paket 3× makan, Detail Resep (dengan harga bahan terkalibrasi Indramayu), Ganti Menu, Tandai Dimakan + Toast `Batal`, dan State Mode Kepepet (Mi Kriting vs Si Nasi + bahan paling ekonomis).
  - `dashboard.html`: KPI animasi, grafik **Chart.js** 7 hari dengan **garis Target horizontal putus-putus** (toggle Kalori/Rupiah), checklist 3 slot makan harian, dan modal **Rapor 90 Piring** dengan unduh PNG.
  - `lokasi.html`: Tab terpadu **Warung & Pasar Lokal** (form kontribusi `pending` + konfirmasi Bu Tini) dan **Patokan Harga Pangan Indramayu** (18 komoditas, bisa diakses langsung via `#harga-pangan`).
  - `admin.html`: **Meja Kurasi & Verifikasi** dengan _role guard_ (`role = 'admin'`), moderasi warung `pending` → `approved`, CRUD + edit harga bahan pangan Indramayu, verifikasi katalog menu, dan tombol **Reset Data Demo Awal**.
- **Audit Anti-Slop (`docs/ANTI_SLOP_AUDIT.md`):**
  - Menghilangkan klise AI slop (accent warna 1 kata pada H1, emoji/glyph panah/bintang mentah sebagai ikon, spam badge di setiap kartu, header pill redundan).
  - Tipografi dibatasi tepat 2 keluarga lokal via `@fontsource` (`Plus Jakarta Sans Variable` + `Caveat 700`) dengan `tabular-nums`.
  - Seluruh transisi interaktif `<200ms` ease-out, `:active scale(0.97)`, dan menghormati `prefers-reduced-motion: reduce`.
- **Database, RLS & Patokan Harga Indramayu:**
  - Migration SQL `001`–`003` (`cities`, `menus`, `places`, `user_logs`, `profiles` dengan `role` + trigger anti-eskalasi, `food_prices`, dan helper `public.is_admin()`).
  - 18 patokan harga bahan pangan pokok sekitar Kabupaten Indramayu (mengacu pantauan pasar Kec. Terisi, Kertasemaya, Krangkeng & estimasi pasar lokal 2025–2026).
  - 33 menu katalog (sebagian `verified = true` `source = 'patokan_pasar_indramayu_2026'`, sisanya `sample`), 6 lokasi `approved` + 2 antrean `pending` siap dimoderasi.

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
- `npm test` — Jalankan seluruh unit test (`gizi`, `budget`, `menu`, `localStore`, `authAndAdmin`) dan tes integrasi RLS Postgres (`@electric-sql/pglite`).
- `npm run lint` — Cek aturan TypeScript & batas arsitektur murni `src/services/`.
- `npm run format` — Cek kerapian format Prettier.
- `npm run build` — Typecheck + bundle produksi seluruh 9 halaman ke `dist/`.

---

## Kredensial Demo & Penguji (Mode Lokal)

| Peran                      | Email                         | Password               | Akses                                                            |
| :------------------------- | :---------------------------- | :--------------------- | :--------------------------------------------------------------- |
| **Mahasiswa**              | `raka@ngekossehat.id`         | `NgekosRaka2026!`      | Racik paket, profil gizi, dashboard, usul warung (`pending`)     |
| **Mahasiswa (alias juri)** | `juri.demo@ngekossehat.local` | `NgekosSehatDemo2026!` | Sama dengan akun mahasiswa di atas                               |
| **Admin Verifikator**      | `admin@ngekossehat.id`        | `AdminNgekos2026!`     | Moderasi warung, edit 18 harga pangan Indramayu, verifikasi menu |

> **Catatan Keamanan:** Jangan pernah menyimpan `SUPABASE_SERVICE_ROLE_KEY` di repository Git atau kode client (`src/`). Untuk environment Supabase staging, buat akun demo via `npm run seed:demo` setelah mengisi `.env`.

---

## Struktur Folder

```text
ngekossehat/
├─ index.html              # Landing + kalkulator gizi tanpa daftar
├─ masuk.html              # Masuk / Daftar nyata + akses demo Mahasiswa & Admin
├─ onboarding.html         # 3 slide cerita (navigasi keyboard)
├─ profil-gizi.html        # Form data tubuh, aktivitas, budget & kota
├─ hasil.html              # Hasil IMT, BMR, TDEE, target kalori & budget
├─ beranda.html            # Racik paket 3x makan + resep + ganti menu + hemat
├─ dashboard.html          # KPI animasi + Chart.js target line + Rapor 90 Piring
├─ lokasi.html             # Direktori warung + tab Patokan Harga Pangan Indramayu
├─ admin.html              # Panel moderasi warung, CRUD harga pangan & verifikasi menu
├─ public/favicon.svg      # Ikon Si Nasi
├─ docs/                   # ANTI_SLOP_AUDIT.md, DESIGN_TOKENS.md, DECISIONS.md
├─ supabase/
│  ├─ migrations/          # SQL 001 (schema), 002 (RLS), 003 (food_prices & admin)
│  └─ seed.sql             # 3 kota, 18 harga pangan Indramayu, 33 menu, 8 lokasi
├─ src/
│  ├─ content/copy.ts      # Pusat copywriting & narasi Gang Mangga
│  ├─ lib/                 # fonts.ts, motion.ts, supabase.ts, dom.ts, format.ts
│  ├─ services/            # gizi.ts, budget.ts, menu.ts (100% fungsi murni)
│  ├─ api/                 # auth, admin, foodPrices, menus, profile, logs, places
│  ├─ components/          # appShell, mealCard, button, illustrations, dll.
│  ├─ pages/               # Satu entrypoint TS per file .html
│  └─ styles/main.css      # Tailwind v4 @theme + design tokens + keyframe animasi
└─ tests/                  # Unit test Vitest + tes RLS Postgres (PGlite)
```

---

## Sumber & Status Data Harga Pangan Indramayu

- Harga referensi bahan pokok utama (beras medium, telur ayam ras, daging ayam ras, minyakita, bawang merah, bawang putih, cabai) mengacu pada laporan pantauan harga pasar lokal Kabupaten Indramayu (Kec. Terisi, Kertasemaya, Krangkeng, 2025–2026) yang ditampilkan transparan di kolom **Sumber & Catatan** pada halaman `lokasi.html#harga-pangan` dan `admin.html`.
- Komoditas tambahan dan menu bertanda `sample` disediakan sebagai estimasi awal yang dapat langsung diperbarui atau diverifikasi oleh admin melalui **`admin.html`** (atau migration SQL baru di `supabase/migrations/`).
