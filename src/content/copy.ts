import type {
  ActivityLevel,
  ImtCategory,
  MealType,
  NutritionGoal,
  PlaceType,
} from '../types/domain';

/**
 * Pusat seluruh teks UI, cerita karakter Gang Mangga, label status, dan pesan error ramah pengguna.
 * Sengaja dipisah di satu tempat agar dialog (mis. Bu Tini) mudah diterjemahkan ke basa Dermayu
 * tanpa menyentuh logika maupun kode HTML halaman.
 */
export const COPY = {
  brand: {
    name: 'NgekosSehat',
    tagline: 'Kenyang itu direncanakan, bukan kebetulan.',
    subTagline: 'Makan sehat, dompet tetap selamat.',
    locationDefault: 'Indramayu',
  },

  characters: {
    raka: {
      name: 'Raka',
      role: 'Si Anak Rantau',
      quote: 'Nanti aja deh makannya... eh, udah jam 3.',
    },
    siNasi: {
      name: 'Si Nasi',
      role: 'Suara Aplikasi',
      greeting: 'Tanggal tua? Tenang, piringmu masih aman kok.',
      lowBudgetWarning: 'Budget-nya mepet banget nih. Belum cukup buat 3x makan bergizi.',
    },
    buTini: {
      name: 'Bu Tini',
      role: 'Ibu Warteg Gang Mangga',
      greeting: 'Makan dulu, Nak. Lauknya masih banyak.',
      thanksContribution: 'Makasih infonya ya, Nak! Biar anak kost lain gampang nyari makan murah.',
    },
    miKriting: {
      name: 'Mi Kriting',
      role: 'Godaan Tanggal Tua',
      temptation: 'Psst... aku aja. Lima menit kelar.',
      rule: 'Mi instan boleh — asal pilihan, bukan pelarian.',
    },
  },

  nav: {
    beranda: { label: 'Beranda', href: '/beranda.html' },
    paket: { label: 'Paket', href: '/beranda.html#paket' },
    budget: { label: 'Budget', href: '/dashboard.html' },
    lokasi: { label: 'Lokasi', href: '/lokasi.html' },
    profil: { label: 'Profil', href: '/profil-gizi.html' },
  },

  mealSlotLabels: {
    sarapan: 'Sarapan',
    siang: 'Makan Siang',
    malam: 'Makan Malam',
    camilan: 'Camilan',
  } satisfies Record<MealType, string>,

  mealSlotPercentages: {
    sarapan: '25% Budget',
    siang: '40% Budget',
    malam: '35% Budget',
  },

  imtLabels: {
    sangat_kurus: 'Sangat Kurus',
    kurus: 'Kurus',
    normal: 'Normal',
    gemuk: 'Gemuk',
    obesitas: 'Obesitas',
  } satisfies Record<ImtCategory, string>,

  imtDescriptions: {
    sangat_kurus: 'Berat badan perlu ditambah bertahap dengan lauk tinggi protein dan energi.',
    kurus: 'Tambah porsi lauk dan karbohidrat seimbang agar energi kuliah tetap kuat.',
    normal: 'Sudah seimbang! Pertahankan pola 3x makan teratur dan cukup sayur.',
    gemuk: 'Jaga porsi karbohidrat dan perbanyak sayur serta lauk panggang/rebus.',
    obesitas: 'Fokus defisit kalori bertahap tanpa melewatkan sarapan bergizi.',
  } satisfies Record<ImtCategory, string>,

  activityLabels: {
    sangat_jarang: 'Sedentari (kebanyakan duduk / tugas kost)',
    ringan: 'Ringan (jalan ke kampus / aktivitas ringan)',
    sedang: 'Sedang (olahraga 3–5× seminggu)',
    berat: 'Berat (olahraga / kerja fisik rutin)',
    sangat_berat: 'Sangat Berat (latihan fisik intens)',
  } satisfies Record<ActivityLevel, string>,

  goalLabels: {
    turun: 'Turun berat badan (−500 kkal/hari)',
    jaga: 'Jaga berat badan (±0 kkal/hari)',
    naik: 'Naik berat badan (+500 kkal/hari)',
  } satisfies Record<NutritionGoal, string>,

  placeTypeLabels: {
    warung: 'Warteg / Warung',
    pasar: 'Pasar',
    toko: 'Toko / Katering',
  } satisfies Record<PlaceType, string>,

  badges: {
    sampleMenu: 'Data contoh',
    verifiedMenu: 'Terverifikasi',
    verifiedPlace: 'Terverifikasi',
    pendingPlace: 'Menunggu cek',
    instantNoodle: 'Mi instan + gizi',
    masakSendiri: 'Masak sendiri',
    beliJadi: 'Beli jadi',
  },

  actions: {
    seeRecipe: 'Lihat resep',
    swapMenu: 'Ganti menu',
    markEaten: 'Tandai dimakan',
    alreadyEaten: 'Sudah dimakan',
    retry: 'Coba lagi',
    undo: 'Batal',
    skip: 'Lewati',
    close: 'Tutup',
  },

  states: {
    loadingMenu: 'Si Nasi lagi meracik paket makan terbaik untukmu...',
    emptyTitle: 'Belum ada data di sini',
    emptySubtitle: 'Coba ubah filter atau muat ulang halaman.',
    offlineTitle: 'Koneksi sedang terganggu',
    offlineSubtitle: 'Tenang, kalau ada cache terakhir akan kami tampilkan dulu.',
    cacheNotice: 'Menampilkan data tersimpan terakhir karena koneksi offline.',
  },

  errors: {
    supabaseNotConfigured:
      'Konfigurasi server belum diisi. Tambahkan VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di file .env.',
    authRequired: 'Kamu perlu masuk akun dulu untuk menyimpan data ini.',
    invalidCredentials: 'Email atau kata sandi belum cocok. Coba periksa lagi ya.',
    emailAlreadyUsed: 'Email ini sudah terdaftar. Silakan masuk saja.',
    networkFailed: 'Gagal terhubung ke server. Periksa koneksi internetmu lalu coba lagi.',
    validationGeneric: 'Data yang dimasukkan belum valid. Periksa kembali isianmu ya.',
    duplicateLog: 'Catatan makan untuk waktu makan di tanggal tersebut sudah ada.',
    unknown: 'Terjadi kendala sementara di sistem. Silakan coba lagi sebentar lagi.',
  },
} as const;
