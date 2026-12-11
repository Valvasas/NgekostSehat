# Catatan Keputusan Teknis & Celah yang Ditemukan (`DECISIONS.md`)

Dokumen ini mencatat keputusan arsitektur, koreksi celah dari prompt/desain, dan pilihan alternatif beserta alasannya agar mudah dipahami seluruh tim (3 orang).

---

## 1. Status Dokumen Referensi (`Proposal_NgekosSehat.pdf` & Figma)

- **Temuan:** File `docs/Proposal_NgekosSehat.pdf` belum ada di workspace saat inisiasi proyek, sedangkan file Figma `NgekosSehat — UI Design (IT Competition 2026)` tersedia penuh dan terbuka.
- **Keputusan:** Angka rumus (IMT Kemenkes, Mifflin-St Jeor, proporsi 25% / 40% / 35%, dan daftar kolom tabel) mengacu ke `PROMPT_Build_NgekosSehat.md` dan desain Figma. Begitu PDF proposal diletakkan di `docs/Proposal_NgekosSehat.pdf`, tim wajib mencocokkan apakah ada perubahan konstanta tujuan kalori atau cakupan layar.

---

## 2. Pemilihan Runner Pengujian RLS & Database Lokal di `npm test`

- **Konteks:** Prompt meminta integrasi Supabase + uji RLS (memastikan User A tidak bisa membaca `user_logs` User B), sementara environment sandbox tidak selalu memiliki `supabase` CLI / instance Postgres eksternal yang berjalan saat `npm test`.
- **Opsi yang dipertimbangkan:**
  1. **Mock client Supabase di Vitest:** Cepat, tetapi tidak benar-benar mengeksekusi SQL migration, `CHECK constraint`, `UNIQUE`, maupun kebijakan RLS Postgres yang sebenarnya.
  2. **Menjalankan Postgres + `supabase start` saja:** Menguji SQL asli, tetapi `npm test` akan gagal di mesin teman tim yang belum menyalakan Docker/Supabase CLI.
  3. **Postgres WASM in-memory (`@electric-sql/pglite`) di Vitest + tetap menyediakan file `supabase/migrations/*.sql` standar untuk Supabase CLI:** Mengeksekusi SQL migration dan RLS asli Postgres di setiap `npm test` tanpa butuh server eksternal.
- **Pilihan:** **Opsi 3**. File `supabase/migrations/` tetap 100% SQL Postgres standar untuk Supabase CLI / Cloud, dan `tests/rls.test.ts` menguji file SQL tersebut langsung di engine Postgres nyata lewat `@electric-sql/pglite`.

---

## 3. Celah Matematika Batas Kategori IMT Kemenkes

- **Temuan di Prompt (Bagian 6):** Prompt menulis batas `< 17.0` sangat kurus, `17.0 sampai 18.4` kurus, `18.5 sampai 25.0` normal, `25.1 sampai 27.0` gemuk, `> 27.0` obesitas. Secara matematis ada celah (_dead-zone_) pada angka desimal seperti `18.44` atau `25.04` sebelum pembulatan 1 desimal.
- **Opsi:**
  1. Membulatkan IMT ke 1 desimal dulu sebelum klasifikasi (`Math.round(imt * 10) / 10`). Risiko: nilai `18.44` turun ke `18.4`, sedangkan `18.46` naik ke `18.5`, agak ambigu saat batas `25.05`.
  2. Menggunakan interval kontinu tanpa celah pada fungsi klasifikasi (`< 17.0`, `17.0 <= imt < 18.5`, `18.5 <= imt <= 25.0`, `25.0 < imt <= 27.0`, `> 27.0`).
- **Pilihan:** **Opsi 2 (interval kontinu)** karena aman untuk semua angka desimal `number` tanpa celah, sekaligus tetap cocok dengan fixture uji (`24.22` → `normal`) dan ambang batas Kemenkes RI.

---

## 4. Pemetaan 5 Tab Bottom Navigation Figma ke Halaman MPA

- **Temuan perbedaan Figma vs Prompt:**
  - Di Figma (`Style Guide` & `Mobile Screens`), Bottom Navigation memiliki **5 tab**: `Beranda`, `Paket`, `Budget`, `Lokasi`, `Profil`.
  - Di Prompt (Bagian 4), file MPA HTML ada 8 halaman: `index.html`, `masuk.html`, `onboarding.html`, `profil-gizi.html`, `hasil.html`, `beranda.html`, `dashboard.html`, `lokasi.html` (tanpa `paket.html` terpisah).
- **Opsi:**
  1. Menambah `paket.html` baru (berarti mengubah struktur folder Bagian 4 prompt).
  2. Menjaga struktur 8 file HTML sesuai prompt: tab `Beranda` dan `Paket` berbagi alur pada `beranda.html` (mis. `beranda.html` dan `beranda.html#paket` atau panel hasil paket langsung di `beranda.html`), `Budget` → `dashboard.html`, `Lokasi` → `lokasi.html`, dan `Profil` → `profil-gizi.html` (atau tab profil terintegrasi).
- **Pilihan sementara (Fase 1):** Mempertahankan **8 file HTML sesuai Bagian 4 prompt** dan membuat `bottomNav.ts` menerima `NavKey` yang fleksibel (`'beranda' | 'paket' | 'budget' | 'lokasi' | 'profil'`), di mana saat ini `'paket'` diarahkan ke `beranda.html#paket` agar tetap 100% patuh pada daftar file prompt. Keputusan final apakah `paket.html` dipisah di Fase 4 perlu dikonfirmasi Jei.

---

## 5. Penyimpanan Mode Masak (`Masak sendiri` vs `Beli jadi`) Tanpa Mengubah Skema Tabel `menus`

- **Temuan:** Di Figma (`B1`, `B2`, `B3`, `B4`), pengguna bisa memilih mode `Masak sendiri`, `Beli jadi`, atau `Campur`, sedangkan di Prompt Bagian 7 tabel `menus` tidak memiliki kolom khusus `cooking_mode` — melainkan kolom `tags (text[])`.
- **Opsi:**
  1. Menambah kolom baru `cooking_mode` di tabel `menus` (menyimpang dari spesifikasi kolom prompt).
  2. Menyimpan `'masak_sendiri'` atau `'beli_jadi'` di dalam kolom `tags (text[])` serta memanfaatkan nilai default `'campur'` bila user tidak memfilter.
- **Pilihan:** **Opsi 2 (`tags`)**. Skema tabel `menus` tetap persis seperti prompt Bagian 7, sementara `buildDailyPlan` dan filter di Fase 4 tetap bisa memfilter preferensi mode masak dengan rapi.

---

## 6. Strategi Pengujian & Batas Kalori Minimum di `services/gizi.ts`

- **Temuan:** Untuk pengguna bertubuh sangat mungil yang memilih tujuan `"turun"` (`TDEE - 500`), secara aritmetika hasil bisa turun di bawah `1000` kkal yang tidak aman secara gizi.
- **Opsi:**
  1. Mengembalikan `tdee - 500` apa adanya tanpa batas bawah.
  2. Menetapkan lantai aman fisiologis minimal `1000` kkal (`Math.max(1000, tdee - 500)`) sambil mencatat di UI bila `tdee - 500 < 1200`.
- **Pilihan:** **Opsi 2**, namun tidak memengaruhi fixture normal (`2292.81` atau `1792.81` tetap persis `tdee ± 500`).

---

## 7. Penanganan Harga Kota (`price_index`) & Pembulatan Budget Harian

- **Pembulatan `budget_harian`:** `Math.floor(monthlyBudgetIdr / 30)` dipilih alih-alih `Math.round`, supaya 30 hari penuh tidak pernah melebihi budget bulanan anak kost (contoh: `Rp900.000 / 30 = Rp30.000` persis; `Rp500.000 / 30 = Rp16.666` × 30 = `Rp499.980 <= Rp500.000`).
- **Pengali indeks kota (`cities.price_index`):** Harga dasar pada `menus` disimpan dengan basis `Indramayu (1.00)`. Untuk kota lain (`Bandung 1.10`, `Jakarta 1.30`), harga efektif dihitung di `services/budget.ts` dengan `Math.round(basePriceIdr * priceIndex)` dan dibulatkan wajar tanpa mengubah harga dasar di database.

---

## 8. Keamanan RLS `places` saat Kontribusi User (`INSERT` vs `.select()`)

- **Konteks:** Kebijakan RLS tabel `places` mengizinkan publik `SELECT` **hanya** untuk baris `status = 'approved'`, sedangkan user login `INSERT` wajib `status = 'pending'`.
- **Celah yang dicegah:** Di Supabase JS, pemanggilan `.insert(...).select()` pada tabel `places` akan **gagal 403/42501** karena baris baru yang berstatus `'pending'` tidak lolos kebijakan `SELECT`!
- **Keputusan:** Di `src/api/places.ts`, fungsi `submitPlaceContribution` sengaja hanya memanggil `.insert(...)` tanpa `.select()`, dan UI menampilkan halaman konfirmasi (`C4`) secara optimis.

---

## 9. Dual-Mode Data Layer (Supabase + Fallback Demo Lokal di `src/api/localStore.ts`)

- **Konteks:** User ingin langsung mencoba website berjalan mulus saat ini sebelum `.env` Supabase Cloud diisi, sementara arsitektur `src/services/` dan `src/pages/` harus tetap rapi dan siap langsung beralih ke Supabase.
- **Opsi yang dipertimbangkan:**
  1. Memblokir seluruh halaman sampai `.env` Supabase terisi (menyulitkan demo cepat & review UI sekarang).
  2. Menaruh data mock di dalam `pages/` (melanggar aturan pemisahan `api/` vs `pages/` dan menciptakan kode ganda saat migrasi ke Supabase).
  3. Menempatkan `src/api/localStore.ts` di dalam lapisan `src/api/` dengan kontrak `{ data, error }` identik seperti query Supabase, aktif otomatis hanya saat `!isSupabaseConfigured()`.
- **Pilihan:** **Opsi 3**. Begitu `.env` diisi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`, seluruh panggilan di `src/api/` otomatis beralih ke Supabase Postgres + RLS tanpa mengubah satu baris pun di `src/services/` atau `src/pages/`.
