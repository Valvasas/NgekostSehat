# Panduan Presentasi Teknis NgekosSehat (Untuk Juri IT Competition 2026)

Dokumen ini disusun ringkas agar tim dapat menjelaskan **struktur kode, alasan arsitektur, rumus/algoritma inti, dan demo live 2 menit** di depan juri secara percaya diri tanpa kebingungan.

---

## 1. Peta Arsitektur 4 Lapis (Dijaga Otomatis oleh ESLint)

Aturan impor lintas lapisan dikunci langsung di `eslint.config.mjs` sehingga kode selalu rapi dan terukur:

| Lapisan                      | Lokasi                          | Tanggung Jawab                                                                                            | Boleh Mengakses DOM/Jaringan?                                 |
| :--------------------------- | :------------------------------ | :-------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------ |
| **1. Kontrak Data**          | `src/types/domain.ts`           | Tipe data inti bersama (`MenuItem`, `KostPreferences`, `IsiPiringkuScore`, `FoodPriceReport`, dll.)       | Tidak                                                         |
| **2. Logika Murni**          | `src/services/`                 | Seluruh rumus gizi, pembagian budget, filter alat & pantangan, skor Isi Piringku, dan kalibrasi harga     | **Dilarang ESLint** (100% deterministik & mudah diuji Vitest) |
| **3. Akses Data & Utilitas** | `src/api/`, `src/lib/`          | Dual-mode Supabase + fallback lokal (`localStore.ts`), PWA (`pwa.ts`), foto makanan, dan penyimpanan aman | Ya                                                            |
| **4. Antarmuka (UI)**        | `src/components/`, `src/pages/` | Komponen DOM aksesibel (`createEl`, tanpa `innerHTML` dinamis), 9 halaman MPA Vite                        | Ya (wajib lewat `src/api/`, dilarang panggil Supabase mentah) |

> **Poin kuat untuk juri:** _"Seluruh rumus bisnis kami berada di `src/services/` tanpa ketergantungan UI atau database, jadi satu fungsi bisa dipakai sekaligus untuk kalkulasi real-time, simulasi admin, dan unit test otomatis."_

---

## 2. Penjelasan 5 Algoritma & Sistem Inti (Siap Jawab Tanya-Jawab)

### A. Status Gizi & Target Kalori (`src/services/gizi.ts`)

- **IMT (Kemenkes RI):** `BB (kg) / (TB (m))²`, dikelompokkan ke 5 kategori kontinu (`<17`, `17–<18,5`, `18,5–25`, `>25–27`, `>27`).
- **BMR (Mifflin-St Jeor 1990):**
  - Pria: `(10 × BB) + (6,25 × TB) − (5 × usia) + 5`
  - Wanita: `(10 × BB) + (6,25 × TB) − (5 × usia) − 161`
- **TDEE & Target:** `BMR × faktor aktivitas`, lalu `-500` (turun), `0` (jaga), atau `+500` (naik), dengan batas aman minimum `1.000 kkal/hari`.

### B. Racik Paket 3× Makan & Pembagian Budget (`src/services/budget.ts`, `src/services/menu.ts`)

- Membagi budget dan kalori harian ke 3 slot: **Sarapan 25% · Makan Siang 40% · Makan Malam 35%**.
- Harga menu otomatis menyesuaikan indeks biaya kota (`Indramayu ×1`, `Yogyakarta ×0.95`, `Cirebon ×1.02`, `Semarang ×1.05`, `Bandung ×1.1`, `Jakarta ×1.3`).
- Aturan sehat otomatis: mi instan dibatasi maksimal **2×/minggu**, mi dengan telur/sayur diprioritaskan di atas mi polos, dan menu tidak diulang dalam **3 hari terakhir**.

### C. Filter Alat Masak Kost & Pantangan Makan (`src/services/kostFilter.ts`)

- Menyaring **ketat sebelum pemilihan budget** agar pantangan (`Tanpa Pedas`, `Tanpa Seafood`, `Ramah Maag`) dan kondisi kamar (`Cuma Rice Cooker`, `Panci Listrik`, `Tanpa Alat`) **tidak pernah dilanggar** secara diam-diam.
- Menu masak sendiri yang cukup memakai kukus/rebus/rice cooker otomatis diberi label **Bisa Rice Cooker**.
- Jika kombinasi filter membuat suatu slot kosong, sistem mengembalikan state `no_menu_available` dengan tombol **Reset semua filter**.

### D. Skor Keseimbangan Gizi "Isi Piringku" (`src/services/isiPiringku.ts`)

Skala transparan **0–100 poin**:

1. **Protein (40 poin):** dibanding target `0,95 g/kg BB` (min. `50 g/hari`).
2. **Sayur & Buah (35 poin):** `3/3 piring = 35`, `2/3 = 26`, `1/3 = 14`, `0/3 = 0`.
3. **Proporsi Makro & Batas Mi (25 poin):** penalti jika karbo `>72%`/`<40%`, lemak `>35%`, atau terdapat mi instan polos (`<10 g` protein).

- Output disertai label (`Sangat Seimbang` / `Cukup Seimbang` / `Perlu Sayur/Protein`), bar visual **Karbo / Protein / Lemak**, serta 1 saran praktis anak kost.

### E. Relasi Harga Bahan → Harga Menu & Crowdsourcing (`src/services/pricing.ts`, `src/api/localStore.ts`)

- Setiap menu memiliki rincian `ingredients` yang dipetakan secara deterministik ke 24 komoditas acuan pasar Kab. Indramayu.
- Mahasiswa bisa klik **Lapor Harga** di halaman _Lokasi & Harga Pangan_ dan langsung melihat simulasi **berapa menu yang terdampak**.
- Saat **Admin Verifikator** klik **Setujui & Kalibrasi**, satu transaksi memperbarui harga pasar komoditas, menghitung ulang harga modal/porsi (`roundToNearest50`), dan otomatis mengkalibrasi seluruh harga menu terkait di katalog.

### F. PWA Installable & Mode Offline Ringan (`public/manifest.webmanifest`, `public/sw.js`, `src/lib/pwa.ts`)

- Memakai **Network-First** untuk navigasi halaman HTML (fallback cache saat sinyal pasar lemah) dan **Stale-While-Revalidate** untuk aset statis + 8 foto WebP makanan.
- Dilindungi guard khusus agar file dev-server Vite (`/src/`, `/node_modules/`, `/@`) tidak pernah ikut ter-cache saat pengembangan.

---

## 3. Skenario Demo Live 2 Menit di Depan Juri

1. **Beranda (`beranda.html`):** Tunjukkan **Skor Isi Piringku** dan 3 foto makanan nyata di bawah total budget.
2. **Uji Realitas Kost:** Klik chip **Cuma Rice Cooker** + **Tanpa Pedas** → tunjukkan seluruh 3 piring langsung berubah mengikuti aturan alat & lambung, plus tombol **Daftar Belanja** & **Siap Offline (PWA)** di sidebar.
3. **Uji Skalabilitas Data (`lokasi.html#harga-pangan`):** Klik **Lapor Harga** pada **Telur Ayam Ras**, ubah ke `Rp36.000`, tunjukkan simulasi dampak menu otomatis, lalu kirim laporan.
4. **Uji Panel Admin (`admin.html`):** Masuk sebagai Admin Demo → buka tab **Harga Pangan Indramayu** → tunjukkan badge antrean laporan → klik **Setujui & Kalibrasi** → harga bahan dan seluruh menu telur langsung ter-update!
