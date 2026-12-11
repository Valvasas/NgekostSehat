# PROMPT: Build NgekosSehat (titik awal, Vite + TypeScript Vanilla + Supabase)

> Cara pakai: buka folder kosong, jalankan Claude Code di sana, taruh PDF proposal di `docs/Proposal_NgekosSehat.pdf`, lalu tempel seluruh isi file ini sebagai prompt pertama.

---

## 0. Peran dan konteks

Kamu adalah senior full-stack engineer sekaligus mentor. Kamu membantu aku (Jei) dan 2 temanku (keduanya masih pemula) membangun **NgekosSehat** untuk **IT Competition 2026 (HIMATIF POLINDRA), cabang Web Development**.

NgekosSehat adalah web app mobile-first untuk anak kost: menghitung kebutuhan gizi (IMT, BMR, TDEE), lalu menyusun menu harian yang **muat di budget** mereka, dengan konteks lokal Indramayu. Identitas brand-nya: cerita "Udah makan belum?", karakter Si Nasi, Raka, Bu Tini, dan Mi Kriting, dengan tagline "Kenyang itu direncanakan, bukan kebetulan."

Hal-hal yang wajib kamu pegang:
- Yang dinilai juri adalah **website yang benar-benar jalan**, bukan hanya desain. Prioritaskan satu alur utama yang mulus.
- Kode harus **mudah dibaca pemula**: sederhana, ada komentar berbahasa Indonesia di bagian penting, tidak ada abstraksi yang berlebihan.
- Kalau instruksiku keliru, tidak efisien, atau melanggar best practice, **bilang langsung dan koreksi**. Jangan menurut begitu saja.
- Kalau ada celah yang lupa kusebut (edge case, validasi, aksesibilitas), **isi sendiri** dan catat di `docs/DECISIONS.md`.

Deadline lomba: `[ISI TANGGAL]`. Anggap waktu terbatas, jadi jangan menambah fitur di luar daftar.

## 1. Tech stack (final, jangan diganti)

- **Vite + TypeScript (vanilla)**, mode `strict`. Tanpa React, Vue, atau framework lain.
- **Multi-page app (MPA)**: beberapa file `.html` sebagai entry (konfigurasi `build.rollupOptions.input` di `vite.config.ts`).
- **Tailwind CSS v4 versi build** (`@tailwindcss/vite`). **Dilarang** pakai Tailwind CDN.
- **Supabase** (Postgres + Auth + RLS) lewat `@supabase/supabase-js`.
- **Chart.js** untuk grafik dashboard.
- **Vitest** untuk tes unit rumus dan algoritma.
- Deploy target: **Vercel** (static build).
- Ikon: **Lucide** (pakai SVG inline atau paket `lucide`, jangan campur banyak set).
- Font: **Plus Jakarta Sans** (UI) dan **Caveat** (hanya aksen tulisan tangan, jangan untuk teks panjang). Pakai `@fontsource` supaya tidak bergantung pada CDN.

## 2. Referensi desain (Figma)

File: `https://www.figma.com/design/pa1BjaYnkS3osHIggeUWlj` (fileKey `pa1BjaYnkS3osHIggeUWlj`).

**Kuota MCP Figma sangat terbatas.** Aturannya:
1. Panggil `create_session` dulu, lalu baca desain **seperlunya saja**. Prioritas satu kali baca:
   - Style Guide `3:2` (token warna, tipografi, komponen). Simpan hasilnya ke `docs/DESIGN_TOKENS.md`. Setelah itu **jangan baca ulang**.
   - Layar inti: A1 Welcome `19:1289`, A2 Masuk/Daftar `19:1419`, A3 Profil Gizi `9:86`, A4 Hasil `9:198`, B1 Beranda `10:171`, B3 Detail Resep `16:477`, B4 Ganti Menu `19:1513`, B5 Budget Rendah `18:1399`, C1 Dashboard `16:734`.
   - Landing desktop `5:76` (1440px), untuk `index.html`.
2. Jika kuota habis atau tool gagal: **berhenti membaca Figma**, pakai token di Bagian 3, dan minta aku mengekspor screenshot ke `docs/design/`.
3. Figma adalah **patokan, bukan pixel-perfect**. Kalau ada detail yang ribet, sederhanakan di kode dan catat di `DECISIONS.md`.
4. Jangan menempel screenshot sebagai pengganti UI. Semua UI harus berupa HTML/CSS asli yang bisa diedit.

Layar lain (referensi bonus): B2 `10:327`, B2b `20:1522`, C2 Lokasi `17:702`, C3 Form Kontribusi `17:1039`, C4 Terkirim `18:1041`, C5 Profil `18:1146`, C6 Rapor 90 Piring `39:2517`, slide cerita `38:2148`/`38:2212`/`38:2276`, Dashboard desktop `21:497`, halaman komik tablet `36:1756`, Brand Story `33:102`.

## 3. Design tokens (pakai ini sebagai fallback, lalu cocokkan dengan Figma)

Daftarkan di `@theme` pada `src/styles/main.css` sebagai CSS variable, supaya bisa dipakai lewat class Tailwind.

| Peran | Nilai | Catatan |
|---|---|---|
| Background | `slate-50` | latar halaman |
| Surface | `white` | kartu, sheet |
| Teks utama | `slate-900` | |
| Primary | `emerald-600` | untuk ikon, aksen, outline |
| Primary (tombol berisi) | `emerald-700` | teks putih di emerald-600 hanya 3.77:1 (gagal AA), emerald-700 5.48:1 (lulus) |
| Accent | `amber-500` | **teks di atas amber harus gelap** (slate-900) |
| Error | merah (`red-600`) | khusus validasi dan peringatan, bukan untuk tombol utama |

Nama warna bergaya makanan (untuk dokumentasi dan utilitas): Putih Nasi, Hijau Kangkung, Kuning Telur Dadar, Hitam Kecap, Merah Sambal, Biru Langit Pantura.

- **Efek bayangan "sketch"**: Sketch Press, Sketch Emerald, Sketch Amber. Ambil nilai persisnya dari Figma. Perkiraan: bayangan **offset keras** (tanpa blur), bukan soft shadow.
- Radius, spacing, dan ukuran teks: ambil dari Figma, simpan di `DESIGN_TOKENS.md`.
- Tone visual: lembut, ramah, minimalis, nuansa sketsa. Garis dan bayangan sedikit "digambar tangan", tapi tetap terbaca.

## 4. Arsitektur dan struktur folder

Pisahkan **logika murni** dari **kode yang menyentuh DOM**. Ini kunci supaya rumus mudah dites dan kerja tiga orang tidak tabrakan.

```
ngekossehat/
├─ index.html              Landing + kalkulator tanpa daftar
├─ masuk.html              Masuk/Daftar
├─ onboarding.html         3 slide cerita (ada tombol Lewati)
├─ profil-gizi.html        Form data tubuh
├─ hasil.html              Hasil IMT, BMR, TDEE
├─ beranda.html            Rencana menu harian + budget
├─ dashboard.html          Jurnal + grafik
├─ lokasi.html             (bonus) warung/pasar terdekat
├─ docs/                   proposal, DESIGN_TOKENS.md, DECISIONS.md, design/
├─ supabase/
│  ├─ migrations/          file .sql berurutan
│  └─ seed.sql
├─ src/
│  ├─ content/copy.ts      SEMUA teks cerita dan microcopy (satu tempat, mudah diganti ke Dermayu)
│  ├─ lib/                 supabase.ts, dom.ts (helper aman), format.ts (Rupiah, tanggal)
│  ├─ services/            gizi.ts, budget.ts, menu.ts (FUNGSI MURNI, tanpa DOM, tanpa fetch)
│  ├─ api/                 menus.ts, logs.ts, profile.ts, places.ts (satu-satunya tempat panggil Supabase)
│  ├─ types/               db.ts (tipe tabel), domain.ts
│  ├─ components/          toast.ts, bottomNav.ts, mealCard.ts, skeleton.ts, emptyState.ts
│  ├─ pages/               satu file per halaman (menyambung HTML ke services dan api)
│  └─ styles/main.css
├─ tests/                  gizi.test.ts, budget.test.ts, menu.test.ts
├─ .env.example
└─ vite.config.ts
```

Aturan arsitektur:
- `services/` tidak boleh import `document`, `window`, atau Supabase.
- `pages/` tidak boleh berisi rumus. Ia hanya memanggil `services/` dan `api/`.
- Semua teks yang tampil ke pengguna datang dari `content/copy.ts`.
- Jangan pakai `innerHTML` dengan data dari pengguna atau database. Gunakan `textContent`, atau helper `dom.ts` yang meng-escape. (Pencegahan XSS.)
- Satu halaman, satu `pages/*.ts`. Tidak ada state global yang rumit, cukup modul kecil dan `localStorage` seperlunya.

## 5. Scope

**MVP (wajib selesai dan mulus):**
1. `index.html`: landing + **kalkulator gizi tanpa daftar** (hasil langsung tampil, tidak menyimpan apa pun ke server).
2. Onboarding cerita (3 slide, **wajib bisa dilewati**), disimpan di `localStorage` supaya tidak muncul lagi.
3. Masuk/Daftar (Supabase Auth, email + password) dan **akun demo untuk juri**.
4. Profil gizi: jenis kelamin, usia, tinggi, berat, level aktivitas, tujuan, budget bulanan, kota.
5. Hasil: IMT + kategori, BMR, TDEE, target kalori harian, budget harian.
6. Beranda: rencana menu harian (sarapan, siang, malam) yang muat di budget, dengan progres.
7. Detail resep (bottom sheet) dan **Ganti Menu** (alternatif yang masih muat budget).
8. State **budget terlalu rendah** (Mi Kriting vs Si Nasi): beri tahu kekurangannya berapa rupiah dan tawarkan opsi hemat.
9. Dashboard: jurnal makan per hari + grafik Chart.js (kalori dan pengeluaran).

**Bonus (kerjakan hanya kalau MVP sudah rapi):** Lokasi (daftar warung/pasar), Form Kontribusi (user menambah warung, status `pending`), Profil, **Rapor 90 Piring** (rekap 30 hari × 3 makan, bisa diunduh sebagai gambar lewat canvas), PWA dasar.

## 6. Logika inti (fungsi murni di `services/`)

Tulis dengan JSDoc yang menjelaskan **asal setiap angka**.

**IMT (kategori Kemenkes):** `IMT = BB(kg) / (TB(m))²`
- < 17.0 sangat kurus, 17.0 sampai 18.4 kurus, 18.5 sampai 25.0 normal, 25.1 sampai 27.0 gemuk, > 27.0 obesitas.

**BMR (Mifflin-St Jeor):**
- Pria: `10 × BB + 6.25 × TB(cm) − 5 × usia + 5`
- Wanita: `10 × BB + 6.25 × TB(cm) − 5 × usia − 161`

**TDEE = BMR × faktor aktivitas:** sangat jarang 1.2, ringan 1.375, sedang 1.55, berat 1.725, sangat berat 1.9.

**Penyesuaian tujuan:** turun BB −500 kcal, jaga ±0, naik BB +500 kcal. *(Asumsi umum. Jika proposal menetapkan angka lain, ikuti proposal dan catat di DECISIONS.md.)*

**Pembagian budget dan kalori per waktu makan:** sarapan 25%, siang 40%, malam 35% (sesuai proposal; verifikasi di PDF).
- `budget_harian = budget_bulanan / 30`
- `budget_slot = budget_harian × porsi_slot`

**Fixture tes (wajib ada, hitung manual dulu):** pria, 70 kg, 170 cm, 20 tahun, aktivitas ringan.
- IMT = 70 / 1.7² = 70 / 2.89 = **24.22** (normal)
- BMR = 10×70 + 6.25×170 − 5×20 + 5 = 700 + 1062.5 − 100 + 5 = **1667.5**
- TDEE = 1667.5 × 1.375 = **2292.81**
- Budget bulanan Rp900.000 → harian Rp30.000 → sarapan Rp7.500, siang Rp12.000, malam Rp10.500.

**Algoritma rencana menu (`buildDailyPlan`)**, fungsi murni:
1. Untuk tiap slot: filter menu sesuai `meal_type`, harga ≤ `budget_slot`.
2. Urutkan berdasarkan kedekatan kalori ke target slot, lalu variasi (hindari menu yang sama dalam 3 hari terakhir).
3. Aturan mi instan: **boleh, asal pilihan, bukan pelarian**. Batasi maksimal 2× per minggu dan prioritaskan versi yang ditambah telur atau sayur.
4. Jika ada slot yang tidak punya menu muat: kembalikan `{ status: 'budget_too_low', kekurangan: <rupiah> }` (bukan error, bukan array kosong).
5. Tes minimal: kasus normal, budget pas-pasan, budget terlalu rendah, tidak ada menu di slot, dan input tidak valid.

## 7. Backend (Supabase)

Buat sebagai **migration SQL** di `supabase/migrations/` (bukan klik manual), supaya bisa direproduksi tim.

**Tabel (4 dari proposal + 1 tambahan):**
- `cities`: id, name (unique), province, price_index.
- `menus`: id, city_id, name, meal_type (`sarapan`/`siang`/`malam`/`camilan`), price_idr, kcal, protein_g, carbs_g, fat_g, ingredients (jsonb), steps (jsonb), tags (text[]), is_instant_noodle, **verified (bool, default false)**, source.
- `places`: id, city_id, name, type (`warung`/`pasar`/`toko`), address, lat, lng, price_range, submitted_by (nullable), **status (`pending`/`approved`, default `pending`)**.
- `user_logs`: id, user_id, log_date, meal_type, menu_id, price_idr, kcal, created_at, **unique(user_id, log_date, meal_type)**.
- `profiles` *(tambahan di luar proposal; catat alasannya di DECISIONS.md)*: id (= auth.users.id), display_name, sex, age, height_cm, weight_kg, activity_level, goal, monthly_budget_idr, city_id, updated_at.

Beri `CHECK constraint` untuk nilai wajar (harga ≥ 0, tinggi 100 sampai 250 cm, berat 20 sampai 300 kg, usia 10 sampai 100) dan index pada kolom yang sering difilter.

**Row Level Security (wajib aktif di semua tabel):**
- `cities`, `menus`: semua orang boleh `select`. Tidak ada yang boleh tulis lewat anon key.
- `places`: publik hanya melihat `status = 'approved'`. User yang login boleh `insert` dengan `status = 'pending'` dan `submitted_by = auth.uid()`.
- `user_logs` dan `profiles`: hanya pemilik (`user_id = auth.uid()`) yang boleh select, insert, update, delete.
- Data `profiles` adalah data kesehatan pribadi. Jangan pernah tampil publik.

**Aturan keamanan:**
- Client hanya memakai **anon key** lewat `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`). **`service_role` tidak boleh ada di kode client atau di Git.** Sediakan `.env.example`, pastikan `.env` ada di `.gitignore`.
- Buat akun demo lewat script lokal yang membaca key dari environment, bukan hardcode. Email dan password demo ditulis di README bagian khusus juri.
- Tampilkan pesan error yang ramah. Jangan bocorkan pesan mentah database.

**Seed data (`supabase/seed.sql`):**
- Isi kota Indramayu dan sekitar 25 sampai 40 menu realistis untuk anak kost (nasi telur, tumis kangkung, tempe orek, pecel, soto, mi instan + telur + sayur, dan sejenisnya), tiap slot punya pilihan di berbagai rentang harga.
- **Semua data seed adalah contoh.** Tandai `verified = false` dan `source = 'sample'`. **Jangan mengklaim ini harga asli Pasar Lohbener.** Aku akan memverifikasi harga lapangan lalu mengubah `verified` menjadi true.
- Tulis di README langkah mengganti data sample dengan data asli.

**Lapisan API (`src/api/`):** fungsi bertipe yang mengembalikan `{ data, error }`, dengan error yang sudah diterjemahkan ke pesan ramah. Buat tipe dengan `supabase gen types typescript` ke `src/types/db.ts`.

## 8. Kualitas yang harus terintegrasi sejak awal

- **State lengkap di setiap layar yang memuat data:** loading (skeleton), kosong, error jaringan (tombol "Coba lagi"), dan error validasi form.
- **Aksesibilitas:** HTML semantik, label terhubung ke input, `aria-live` untuk toast dan error, focus ring jelas pada semua elemen interaktif, target sentuh minimal 44px, urutan tab logis, gambar dekoratif `alt=""`, hormati `prefers-reduced-motion`. Kontras teks minimal WCAG AA.
- **Validasi input** di sisi client (ramah) dan di database (CHECK constraint). Anggap input client tidak bisa dipercaya.
- **Responsif:** mobile-first. Halaman aplikasi di tablet dan desktop memakai layout HP yang dipusatkan (`max-w-md`, atau dua kolom di `lg` jika masuk akal). Hanya `index.html` yang punya layout desktop penuh.
- **Performa:** target Lighthouse mobile ≥ 90 (Performance, Accessibility, Best Practices). SVG ilustrasi dioptimasi dan di-lazy-load. Tidak ada library besar yang tidak dipakai.
- **Offline ramah:** kalau fetch gagal, tampilkan pesan jelas dan, bila ada, data menu terakhir dari cache `localStorage`.
- **Bahasa:** UI Bahasa Indonesia santai, nada hangat dan tidak menggurui. Dialog Bu Tini ditulis Bahasa Indonesia dulu (nanti kuganti ke basa Dermayu lewat `copy.ts`).

## 9. Cara kerja dan fase

Kerjakan **berurutan** dan **berhenti setelah Fase 3** untuk melapor. Commit per fase dengan pesan konvensional (`feat:`, `chore:`, `test:`).

- **Fase 0, Fondasi:** scaffold Vite vanilla-ts, MPA config, Tailwind v4, font, `.gitignore`, `.env.example`, ESLint + Prettier ringan, struktur folder, `README.md` (cara jalan, struktur, pembagian tugas untuk 3 orang).
- **Fase 1, Desain:** baca Style Guide Figma sekali, tulis `DESIGN_TOKENS.md`, terapkan token ke `main.css`, buat komponen dasar (tombol, input, chip, badge, kartu menu, toast, bottom nav, skeleton, empty state).
- **Fase 2, Logika + tes:** `gizi.ts`, `budget.ts`, `menu.ts` (`buildDailyPlan`) beserta Vitest sesuai fixture di Bagian 6. Semua tes harus hijau.
- **Fase 3, Backend:** migrations, RLS, seed, tipe database, lapisan `api/`, akun demo. Uji RLS: user A tidak bisa membaca `user_logs` user B.
- *(Fase 4 dan seterusnya dikerjakan setelah aku menyetujui laporan Fase 3)*: halaman MVP satu per satu, lalu polish, lalu bonus.

Sebelum menulis kode di setiap fase, tulis rencana singkat (file apa yang dibuat dan kenapa). Jika ada keputusan teknis yang punya alternatif, tulis **2 sampai 3 opsi + kelebihan/kekurangannya + pilihanmu** di `docs/DECISIONS.md`.

## 10. Larangan

- Jangan ganti stack, jangan tambah framework UI.
- Jangan tambah fitur di luar daftar tanpa bertanya.
- Jangan menaruh secret di Git atau di kode client.
- Jangan menjalankan perubahan ke project Supabase produksi atau menghapus data tanpa konfirmasi dariku. Utamakan Supabase lokal (CLI), atau tanyakan dulu.
- Jangan mengarang data lalu menyebutnya data asli.
- Jangan menyalin gaya atau aset merek lain. Karakter dan ilustrasi hanya dari desainku.

## 11. Definisi selesai (setelah Fase 3) dan format laporan

Laporkan dalam format ini:
1. Apa yang selesai, dengan daftar file penting.
2. Hasil `npm run build` dan `npm test` (tempel ringkasan outputnya).
3. Keputusan teknis yang kamu ambil, dan yang perlu kuputuskan.
4. Asumsi yang kamu buat dan hal di proposal yang tidak cocok dengan prompt ini.
5. Risiko atau hal yang belum beres.
6. Saran langkah berikutnya, maksimal 3 butir.

Jika instruksi di prompt ini bertentangan satu sama lain atau dengan proposal, **sebutkan dulu**, jangan diam-diam memilih.
