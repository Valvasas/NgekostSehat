# Design Tokens — NgekosSehat (`v1.0 — Soft, Friendly & Sketchy`)

Diambil langsung dari **Style Guide — NgekosSehat** di Figma (`node-id=3:2`, file `pa1BjaYnkS3osHIggeUWlj`) dan diterjemahkan ke CSS `@theme` di [`src/styles/main.css`](../src/styles/main.css) agar langsung bisa dipakai lewat utility class Tailwind CSS v4.

---

## 1. Palet Warna (Aturan 60–30–10 + Nama Bergaya Makanan)

| Peran                       | Nama Gaya Makanan   | Hex       | Class Tailwind                            | Catatan Kontras & Pemakaian                                                                                                      |
| --------------------------- | ------------------- | --------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| **Background (60%)**        | Putih Nasi          | `#F8FAFC` | `bg-slate-50`                             | Latar utama halaman agar lega di mata                                                                                            |
| **Surface / Card**          | Putih Piring        | `#FFFFFF` | `bg-white`                                | Kartu menu, form, bottom sheet                                                                                                   |
| **Teks Utama**              | Hitam Kecap         | `#0F172A` | `text-slate-900`                          | Judul, angka harga, outline sketch `1.5px`                                                                                       |
| **Teks Sekunder**           | Abu Arang           | `#475569` | `text-slate-600`                          | Subjudul, metadata, label form                                                                                                   |
| **Border Netral**           | Abu Piring          | `#E2E8F0` | `border-slate-200`                        | Pemisah ringan, garis kartu non-sketch                                                                                           |
| **Primary (30% Identitas)** | Hijau Kangkung      | `#059669` | `text-emerald-600` / `border-emerald-600` | Ikon, progress bar, border chip aktif. **Jangan pakai teks putih normal di atas `#059669`** (kontras `3.77:1` < WCAG AA `4.5:1`) |
| **Tombol Primer**           | Hijau Kangkung Tua  | `#047857` | `bg-emerald-700`                          | **WAJIB** untuk tombol berisi dengan teks putih (`5.48:1`, lulus WCAG AA)                                                        |
| **Primary Muted**           | Kangkung Muda       | `#D1FAE5` | `bg-emerald-100`                          | Latar badge positif, IMT Normal                                                                                                  |
| **Primary Soft**            | Kuah Bening         | `#ECFDF5` | `bg-emerald-50`                           | Latar chip aktif, sorotan lembut                                                                                                 |
| **Accent / CTA (10%)**      | Kuning Telur Dadar  | `#F59E0B` | `bg-amber-500`                            | Tombol CTA hero & highlight utama. **WAJIB pakai teks gelap `#0F172A`** (`8.31:1`; teks putih cuma `2.15:1`)                     |
| **Amber Muted**             | Kuning Mentega      | `#FEF3C7` | `bg-amber-100`                            | Latar kartu peringatan hemat & kotak juri                                                                                        |
| **Amber Ink**               | Kecap Manis Kuning  | `#B45309` | `text-amber-700`                          | Teks status Gemuk Ringan / Hemat                                                                                                 |
| **Danger / Over-budget**    | Merah Sambal        | `#DC2626` | `text-red-600`                            | Peringatan validasi, lewat alokasi, Obesitas (soft bg `#FEE2E2`)                                                                 |
| **Info / IMT Kurus**        | Biru Langit Pantura | `#0284C7` | `text-sky-600`                            | Kategori IMT Kurus / Sangat Kurus (soft bg `#E0F2FE`)                                                                            |

---

## 2. Tipografi

Font dimuat secara lokal lewat `@fontsource-variable/plus-jakarta-sans` dan `@fontsource/caveat` (tanpa ketergantungan CDN saat presentasi offline/lomba).

| Token Skala  | Font              | Ukuran / Line Height                  | Bobot           | Tracking & Catatan                                            |
| ------------ | ----------------- | ------------------------------------- | --------------- | ------------------------------------------------------------- |
| `Display/XL` | Plus Jakarta Sans | `56px / 64px` (`3.5rem / 4rem`)       | ExtraBold (800) | Headline hero desktop                                         |
| `Display/L`  | Plus Jakarta Sans | `40px / 48px` (`2.5rem / 3rem`)       | ExtraBold (800) | Sub-hero / section banner                                     |
| `Heading/H1` | Plus Jakarta Sans | `28px / 36px` (`1.75rem / 2.25rem`)   | ExtraBold (800) | Judul layar mobile                                            |
| `Heading/H2` | Plus Jakarta Sans | `22px / 30px` (`1.375rem / 1.875rem`) | Bold (700)      | Judul kartu / sheet                                           |
| `Heading/H3` | Plus Jakarta Sans | `18px / 26px` (`1.125rem / 1.625rem`) | Bold (700)      | Judul subbagian / nama menu                                   |
| `Number/XL`  | Plus Jakarta Sans | `36px / 44px` (`2.25rem / 2.75rem`)   | ExtraBold (800) | `font-variant-numeric: tabular-nums` untuk `Rp25.000`, `21,3` |
| `Body/L`     | Plus Jakarta Sans | `16px / 24px` (`1rem / 1.5rem`)       | Medium (500)    | Paragraf utama / input                                        |
| `Body/M`     | Plus Jakarta Sans | `14px / 22px` (`0.875rem / 1.375rem`) | Regular (400)   | Teks deskripsi, bahan resep                                   |
| `Caption`    | Plus Jakarta Sans | `12px / 18px` (`0.75rem / 1.125rem`)  | Medium (500)    | Metadata, pill nutrisi, helper text                           |
| `Overline`   | Plus Jakarta Sans | `11px / 16px` (`0.6875rem / 1rem`)    | Bold (700)      | Uppercase, `letter-spacing: 0.08em` (`SARAPAN · 25% BUDGET`)  |
| `Hand/L`     | Caveat            | `32px / 36px` (`2rem / 2.25rem`)      | Bold (700)      | Anotasi singkat maksimal 5–6 kata (`psst, masih hemat kok!`)  |
| `Hand/M`     | Caveat            | `22px / 26px` (`1.375rem / 1.625rem`) | Bold (700)      | Anotasi panah/label (`maks. 5 langkah`, `coba yang ini →`)    |

> **Aturan Keras Tipografi:** Font `Caveat` **dilarang** dipakai untuk teks panjang, form, atau isi resep karena menurunkan keterbacaan.

---

## 3. Garis Sketch, Bayangan Offset, Radius & Spacing

### Bayangan Sketch (Hard Offset — Tanpa Blur)

Gaya visual "Soft, Friendly & Sketchy" memakai garis tepi `1.5px solid #0F172A` dan bayangan padat tanpa blur:

- **Sketch Press (`--shadow-sketch-press`)**: `2px 3px 0 0 #0F172A`
  - Dipakai pada tombol utama, tombol aksen, dan tombol sekunder agar terasa "bisa dipencet".
  - Saat `:active`: bergeser `translate(1px, 2px)` dengan bayangan `1px 1px 0 0 #0F172A`.
- **Sketch Emerald (`--shadow-sketch-emerald`)**: `4px 4px 0 0 #A7F3D0`
  - Dipakai pada Meal Card (`F-02`) dan panel cerita Si Nasi.
- **Sketch Amber (`--shadow-sketch-amber`)**: `4px 4px 0 0 #FDE68A`
  - Dipakai pada kartu peringatan budget terlalu rendah (`B5`) dan kotak "UNTUK JURI IT COMPETITION".

### Radius & Spacing

- **Radius Kartu / Sheet:** `16px` (`rounded-2xl`, bottom sheet atas `24px` / `rounded-t-3xl`).
- **Radius Tombol & Input:** `12px` (`rounded-xl`).
- **Radius Chip & Badge:** `9999px` (`rounded-full`).
- **Target Sentuh Minimum:** `44px × 44px` (`min-h-11 min-w-11`) untuk **semua** tombol, chip, tautan nav, dan ikon interaktif.
- **Spacing Standar:** grid `4px`, padding kartu `16px–24px` (`p-4` sampai `p-6`), jarak antar kartu `12px–16px` (`gap-3` / `gap-4`).

---

## 4. Spesifikasi Komponen Dasar (`src/components/`)

1. **Button (`button.ts`)**: Varian `primary` (`bg-emerald-700 text-white`), `accent` (`bg-amber-500 text-slate-900`), `secondary` (`bg-white text-slate-900`), dan `ghost`. Semua memiliki border `1.5px` (kecuali `ghost`), `shadow-sketch-press`, dan tinggi ≥44px.
2. **Input (`input.ts`)**: Selalu punya `<label for="...">` eksplisit, unit suffix (`kg`, `cm`, `tahun`, `Rp`), `aria-invalid`, dan pesan error terhubung `aria-describedby`.
3. **Chip (`chip.ts`)**: Filter pill dengan `aria-pressed`; saat aktif menampilkan ikon centang dan gaya `bg-emerald-50 border-emerald-600 text-emerald-700`.
4. **Badge (`badge.ts`)**: Label status IMT (Normal, Kurus, Sangat Kurus, Gemuk, Obesitas), status warung (`Terverifikasi`), dan penanda jujur data awal (`Data contoh`).
5. **Meal Card (`mealCard.ts`)**: Kartu menu inti `F-02` (overline slot & alokasi, nama menu, harga `tabular-nums`, pill kalori/protein/mode, badge contoh jika `!verified`, dan tombol `Lihat resep`, tukar menu, serta `Tandai dimakan`).
6. **Bottom Navigation (`bottomNav.ts`)**: 5 tab sesuai Figma (`Beranda`, `Paket`, `Budget`, `Lokasi`, `Profil`) di dalam `<nav aria-label="Navigasi utama">` dengan area klik ≥44px.
7. **Toast / Snackbar (`toast.ts`)**: Container gelap `bg-slate-900 text-white`, `role="status"` & `aria-live="polite"`, mendukung tombol `Batal`.
8. **Skeleton & Empty State (`skeleton.ts`, `emptyState.ts`)**: Loading state (`aria-busy="true"`) yang menghormati `prefers-reduced-motion`, state kosong, dan state gagal jaringan lengkap dengan tombol `"Coba lagi"`.
