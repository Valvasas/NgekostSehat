import type {
  ActivityLevel,
  ImtCategory,
  MealType,
  NutritionGoal,
  PlaceType,
} from '../types/domain';

/**
 * Pusat seluruh teks UI, cerita karakter Gang Mangga, label status, dan pesan error ramah pengguna.
 * Dibersihkan dari seluruh simbol panah/bintang teks mentah (`→`, `★`) sesuai panduan Anti-Slop:
 * ikon selalu dirender memakai vektor Lucide dengan ketebalan garis seragam.
 */
export const COPY = {
  brand: {
    name: 'NgekosSehat',
    tagline: 'Kenyang itu direncanakan, bukan kebetulan.',
    subTagline: 'Makan sehat, dompet tetap selamat.',
    locationDefault: 'Indramayu',
    disclaimer:
      'Dihitung memakai standar IMT Kemenkes RI dan persamaan Mifflin-St Jeor. Bukan diagnosis medis — konsultasikan ke tenaga kesehatan bila perlu.',
    dataSourceNotice:
      'Patokan harga bahan pangan mengacu pantauan pasar wilayah Kab. Indramayu (Kertasemaya, Terisi, Krangkeng, Lohbener, Jatibarang, Karangampel). Menu bertanda sampel masih menunggu survei lanjutan tim.',
  },

  characters: {
    raka: {
      name: 'Raka',
      tag: 'Itu kamu!',
      role: 'Si anak rantau',
      bio: 'Mahasiswa semester 1 yang baru ngekos di Gang Mangga. Semangat kuliah, tapi sering telat makan saat kejar tugas.',
      quote: 'Nanti aja deh makannya... eh, udah jam 3.',
    },
    siNasi: {
      name: 'Si Nasi',
      tag: 'Suara aplikasi',
      role: 'Kawan sepiring',
      bio: 'Mangkok nasi hangat yang peduli. Membagi budget otomatis biar dompet dan gizi seimbang.',
      greeting: 'Udah makan belum? Sisa budget-mu masih cukup kok.',
      lowBudgetWarning: 'Budget-nya mepet banget nih. Belum cukup buat 3x makan bergizi.',
    },
    buTini: {
      name: 'Bu Tini',
      tag: 'UMKM lokal',
      role: 'Ibu warung',
      bio: 'Pemilik warteg ramah mahasiswa dekat kampus. Mewakili warung lokal dan harga pasar Indramayu.',
      greeting: 'Makan dulu, Nak. Lauknya masih banyak.',
      thanksContribution:
        'Makasih infonya ya, Nak! Adik tingkatmu pasti kebantu nyari makan murah.',
    },
    miKriting: {
      name: 'Mi Kriting',
      tag: 'Bukan musuh',
      role: 'Penggoda tanggal tua',
      bio: 'Tidak pernah dijadikan bahan ejekan. Ia pilihan, bukan pelarian — maksimal 2x seminggu dengan telur atau sayur.',
      temptation: 'Udah, aku aja. Lima menit kelar.',
      rule: 'Mi instan boleh — asal pilihan, bukan pelarian.',
    },
  },

  landing: {
    heroOverline: 'IT Competition 2026 · Perencana gizi anak kost',
    heroTitleLine1: 'Makan sehat,',
    heroTitleLine2: 'dompet tetap selamat.',
    heroDesc:
      'NgekosSehat meracik paket makan pagi, siang, dan malam yang pas dengan budget harian dan kebutuhan kalorimu — memakai patokan harga pasar lokal Kabupaten Indramayu.',
    heroPrimaryCta: 'Racik paket gratis',
    heroSecondaryCta: 'Coba kalkulator 30 detik',
    stigmaStrike: 'Katanya, anak kost itu mi instan di tanggal tua.',
    stigmaFlip: 'Kata kami: jago ngatur piring.',
    stigmaHand: 'dari tanggal muda sampai tanggal tua — tanpa harus makan seadanya.',
    metrics: [
      { value: '25 · 40 · 35%', label: 'Alokasi budget sarapan, siang, dan malam otomatis' },
      { value: '33 menu · 18 bahan', label: 'Katalog menu dan patokan harga pasar Kab. Indramayu' },
      { value: 'Rp14–50rb', label: 'Rentang budget harian fleksibel untuk mahasiswa' },
      { value: 'Maks. 5 langkah', label: 'Resep praktis cukup rice cooker atau kompor kost' },
    ],
    storyTitle: '30 hari, 90 piring, satu anak rantau.',
    storySubtitle:
      'Raka baru ngekos di Gang Mangga, Lohbener. Ini bulan pertamanya ngatur makan sendiri — dan tiap babnya adalah satu fitur NgekosSehat.',
    chapters: [
      {
        chapter: 1 as const,
        bab: 'Bab 1',
        month: 'NOV',
        day: '1',
        weekday: 'Sen',
        title: 'Tanggal Muda',
        desc: 'Saldo penuh, jajan tiap hari. Si Nasi muncul: “Dompetmu penuh, tapi piringmu kosong gizi.”',
        tag: 'F-01 Profil gizi',
      },
      {
        chapter: 2 as const,
        bab: 'Bab 2',
        month: 'NOV',
        day: '10',
        weekday: 'Rab',
        title: 'Tiga Piring',
        desc: 'Rp25rb dibagi tiga: sarapan, siang, malam. Raka belajar bikin telur dadar pertamanya.',
        tag: 'F-02 & F-03 Paket + resep',
      },
      {
        chapter: 3 as const,
        bab: 'Bab 3',
        month: 'NOV',
        day: '28',
        weekday: 'Sab',
        title: 'Tanggal Tua',
        desc: 'Mi Kriting ngetuk pintu. Dashboard bilang: sisa budget masih aman sampai kiriman datang.',
        tag: 'F-04 Dashboard',
      },
      {
        chapter: 4 as const,
        bab: 'Bab 4',
        month: 'NOV',
        day: '30',
        weekday: 'Sen',
        title: 'Warung Bu Tini',
        desc: 'Raka nemu warteg hemat, lalu menandainya supaya adik tingkat ikut terbantu.',
        tag: 'F-05 Kontribusi & harga',
      },
    ],
    bentoTitle: 'Lima fitur, satu tujuan: kenyang & sehat',
    bentoSubtitle:
      'Semua dibatasi ke modul inti agar stabil dan siap didemokan penuh — dari hitung gizi sampai moderasi harga pangan.',
    calcTitle: 'Cek status gizimu dalam 30 detik',
    calcSubtitle:
      'Hitung IMT (standar Kemenkes RI) dan kebutuhan kalori harian (rumus Mifflin-St Jeor) tanpa bikin akun. Lanjut racik paket? Baru simpan hasilnya.',
    calcHandNote: 'data kamu nggak disimpan sebelum daftar',
    stepsTitle: 'Tiga langkah, tiap hari',
    steps: [
      {
        num: '1',
        title: 'Isi profil gizi',
        desc: 'Berat, tinggi, usia, jenis kelamin, aktivitas, dan kota. Sekali isi, langsung tahu IMT & target kalori.',
      },
      {
        num: '2',
        title: 'Masukkan budget hari ini',
        desc: 'Misal Rp25.000, pilih masak sendiri atau beli jadi, lalu tekan Racik paket makan.',
      },
      {
        num: '3',
        title: 'Makan, centang, pantau',
        desc: 'Buka resep atau lokasi beli, tandai sudah dimakan — pengeluaran & kalori otomatis tercatat.',
      },
    ],
  },

  onboarding: {
    slides: [
      {
        step: 'Bab 1 dari 3',
        title: '“Udah makan belum?”',
        desc: 'Di rumah, Ibu nanya itu tiap hari. Di kost, nggak ada. Mulai sekarang Si Nasi yang nanya — pagi, siang, dan malam.',
        bubble: 'Udah makan belum? Aku yang nanya mulai sekarang.',
      },
      {
        step: 'Bab 2 dari 3',
        title: 'Satu budget, tiga piring.',
        desc: 'Budget harianmu dibagi otomatis: 25% sarapan, 40% makan siang, 35% makan malam — sesuai indeks harga kotamu.',
        bubble: 'Rp25rb dibagi tiga porsi otomatis',
      },
      {
        step: 'Bab 3 dari 3',
        title: 'Tanggal tua? Tetap makan bener.',
        desc: 'Dashboard ngingetin sisa budget sebelum kamu panik. Mi instan boleh — asal pilihan (maks. 2x seminggu), bukan pelarian.',
        bubble: 'Boleh asal pilihan, bukan pelarian.',
      },
    ],
  },

  auth: {
    title: 'Selamat datang lagi',
    subtitle: 'Masuk untuk menyimpan paket makan & riwayat gizi, atau gunakan akun penguji.',
    judgeBoxTitle: 'Akses cepat juri & penguji',
    judgeBoxDesc:
      'Gunakan tombol 1-klik atau ketik kredensial di bawah untuk menguji alur mahasiswa maupun panel moderasi admin.',
  },

  nav: {
    beranda: { label: 'Beranda', href: './beranda.html' },
    paket: { label: 'Paket', href: './beranda.html#paket' },
    budget: { label: 'Budget', href: './dashboard.html' },
    lokasi: { label: 'Lokasi', href: './lokasi.html' },
    profil: { label: 'Profil', href: './profil-gizi.html' },
    admin: { label: 'Admin', href: './admin.html' },
  },

  mealSlotLabels: {
    sarapan: 'Sarapan',
    siang: 'Makan siang',
    malam: 'Makan malam',
    camilan: 'Camilan',
  } satisfies Record<MealType, string>,

  mealSlotPercentages: {
    sarapan: '25% budget',
    siang: '40% budget',
    malam: '35% budget',
  },

  imtLabels: {
    sangat_kurus: 'Sangat kurus',
    kurus: 'Kurus',
    normal: 'Normal',
    gemuk: 'Gemuk',
    obesitas: 'Obesitas',
  } satisfies Record<ImtCategory, string>,

  imtDescriptions: {
    sangat_kurus: 'Berat badan perlu ditambah bertahap dengan lauk tinggi protein dan energi.',
    kurus: 'Tambah porsi lauk dan karbohidrat seimbang agar energi kuliah tetap kuat.',
    normal: 'Sudah seimbang. Pertahankan pola 3x makan teratur dan cukup sayur.',
    gemuk: 'Jaga porsi karbohidrat dan perbanyak sayur serta lauk kukus atau rebus.',
    obesitas: 'Fokus defisit kalori bertahap tanpa melewatkan sarapan bergizi.',
  } satisfies Record<ImtCategory, string>,

  activityLabels: {
    sangat_jarang: 'Sedentari (banyak duduk / tugas kost)',
    ringan: 'Ringan (jalan ke kampus 1–3x/minggu)',
    sedang: 'Sedang (olahraga 3–5x/minggu)',
    berat: 'Berat (olahraga / kerja fisik rutin)',
    sangat_berat: 'Sangat berat (latihan fisik intens)',
  } satisfies Record<ActivityLevel, string>,

  goalLabels: {
    turun: 'Turun berat badan (-500 kkal/hari)',
    jaga: 'Jaga berat badan (0 kkal/hari)',
    naik: 'Naik berat badan (+500 kkal/hari)',
  } satisfies Record<NutritionGoal, string>,

  placeTypeLabels: {
    warung: 'Warteg / warung',
    pasar: 'Pasar',
    toko: 'Toko / katering',
  } satisfies Record<PlaceType, string>,

  badges: {
    sampleMenu: 'Sampel',
    verifiedMenu: 'Terverifikasi',
    verifiedPlace: 'Terverifikasi',
    pendingPlace: 'Menunggu cek',
    instantNoodle: 'Mi instan + gizi',
    masakSendiri: 'Masak sendiri',
    beliJadi: 'Beli jadi',
  },

  actions: {
    seeRecipe: 'Lihat resep',
    whereToBuy: 'Tempat beli',
    swapMenu: 'Ganti menu',
    markEaten: 'Tandai dimakan',
    alreadyEaten: 'Sudah dimakan',
    retry: 'Coba lagi',
    undo: 'Batal',
    skip: 'Lewati',
    close: 'Tutup',
  },

  states: {
    loadingMenu: 'Menyiapkan paket makan sesuai budget dan target kalorimu...',
    emptyTitle: 'Belum ada data di sini',
    emptySubtitle: 'Coba ubah filter atau muat ulang halaman.',
    offlineTitle: 'Koneksi sedang terganggu',
    offlineSubtitle: 'Data terakhir dari cache perangkat akan ditampilkan bila tersedia.',
    cacheNotice: 'Menampilkan data tersimpan terakhir karena koneksi offline.',
  },

  errors: {
    supabaseNotConfigured: 'Konfigurasi server belum diisi. Aplikasi berjalan dalam Mode Lokal.',
    authRequired: 'Masuk akun terlebih dahulu untuk menyimpan perubahan ini.',
    invalidCredentials: 'Email atau kata sandi belum cocok. Periksa kembali isianmu.',
    emailAlreadyUsed: 'Email ini sudah terdaftar. Silakan masuk saja.',
    networkFailed: 'Gagal terhubung ke server. Periksa koneksi internetmu lalu coba lagi.',
    validationGeneric: 'Data yang dimasukkan belum valid. Periksa kembali isianmu.',
    duplicateLog: 'Catatan makan untuk waktu makan di tanggal tersebut sudah ada.',
    unknown: 'Terjadi kendala sementara di sistem. Silakan coba lagi sebentar lagi.',
  },
} as const;
