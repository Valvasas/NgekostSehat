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
    disclaimer:
      'Dihitung memakai standar IMT Kemenkes RI & persamaan Mifflin-St Jeor. Bukan diagnosis medis — konsultasikan ke tenaga kesehatan bila perlu.',
    sampleDataNotice:
      'Seluruh harga & menu awal masih berstatus Data Contoh (`verified = false`) dan akan diperbarui pasca survei Pasar Lohbener.',
  },

  characters: {
    raka: {
      name: 'Raka',
      role: 'Si Anak Rantau · Pengguna',
      bio: 'Mahasiswa semester 1 yang baru ngekos di Gang Mangga. Semangat, tapi sering lupa makan pas kejar deadline.',
      quote: 'Nanti aja deh makannya... eh, udah jam 3.',
    },
    siNasi: {
      name: 'Si Nasi',
      role: 'Suara Aplikasi',
      bio: 'Mangkok nasi hangat yang cerewet tapi peduli. Tugasnya ngebagi jatah makan biar dompet dan gizi seimbang.',
      greeting: 'Tanggal tua? Tenang, piringmu masih aman kok.',
      lowBudgetWarning: 'Budget-nya mepet banget nih. Belum cukup buat 3x makan bergizi.',
    },
    buTini: {
      name: 'Bu Tini',
      role: 'Ibu Warteg Gang Mangga',
      bio: 'Pemilik warteg ramah mahasiswa dekat kampus. Mewakili warung lokal & kontribusi data harga komunitas.',
      greeting: 'Makan dulu, Nak. Lauknya masih banyak.',
      thanksContribution:
        'Makasih infonya ya, Nak! Adik tingkatmu pasti kebantu nyari makan murah.',
    },
    miKriting: {
      name: 'Mi Kriting',
      role: 'Godaan Tanggal Tua',
      bio: 'Bukan musuh — Mi Kriting cuma sering menggoda di akhir bulan. Aturan emas: boleh, asal pilihan, bukan pelarian.',
      temptation: 'Psst... aku aja. Lima menit kelar.',
      rule: 'Mi instan boleh — asal pilihan, bukan pelarian.',
    },
  },

  landing: {
    heroEyebrow: 'IT COMPETITION 2026 · ANAK KOST INDRAMAYU',
    heroTitle: 'Makan sehat, dompet tetap selamat.',
    heroDesc:
      'NgekosSehat meracik paket makan pagi, siang, dan malam yang pas dengan budget harian dan kebutuhan kalorimu — memakai acuan harga lokal anak kost.',
    heroPrimaryCta: 'Racik Paket Gratis',
    heroSecondaryCta: 'Coba Kalkulator Gizi',
    stigmaEyebrow: 'STIGMA YANG KAMI BALIK',
    stigmaStrike: 'Katanya, anak kost itu... mi instan di tanggal tua.',
    stigmaFlip: 'Kata kami: jago ngatur piring.',
    stigmaHand: 'dari tanggal muda sampai tanggal tua — tanpa harus makan seadanya.',
    metrics: [
      { value: '25 · 40 · 35%', label: 'Alokasi budget sarapan, siang & malam otomatis' },
      { value: '33 Menu', label: 'Katalog contoh awal siap survei warung & pasar lokal' },
      { value: 'Rp15–50rb', label: 'Rentang budget harian fleksibel untuk anak kost' },
      { value: '≤ 5 Langkah', label: 'Resep simpel cukup rice cooker atau kompor kost' },
    ],
    storyEyebrow: '05 · ALUR CERITA',
    storyTitle: 'Satu Bulan Raka: 30 hari, 90 piring',
    chapters: [
      {
        bab: 'Bab 1 · Tanggal Muda',
        date: '1 Nov',
        title: 'Profil Gizi & Target Kalori',
        desc: 'Baru masuk awal bulan, Raka cek IMT & TDEE biar nggak asal kenyang doang.',
      },
      {
        bab: 'Bab 2 · Tiga Piring',
        date: '10 Nov',
        title: 'Racik Paket 25 / 40 / 35%',
        desc: 'Budget Rp25rb dibagi otomatis jadi 3x makan bergizi plus resep praktis.',
      },
      {
        bab: 'Bab 3 · Tanggal Tua',
        date: '28 Nov',
        title: 'Pantau Dashboard & Opsi Hemat',
        desc: 'Mi Kriting menggoda, tapi dashboard bantu jaga sisa budget tetap aman.',
      },
      {
        bab: 'Bab 4 · Warung Bu Tini',
        date: '30 Nov',
        title: 'Lokasi & Rapor 90 Piring',
        desc: 'Berbagi info warteg murah sesama anak kost dan tutup bulan dengan rapor sehat.',
      },
    ],
    calcTitle: 'Cek status gizimu dalam 30 detik',
    calcSubtitle: 'Langsung hitung IMT, BMR, TDEE & pembagian budget tanpa perlu daftar akun.',
    calcHandNote: 'data kamu nggak disimpan sebelum daftar ✓',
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
        desc: 'Misal Rp25.000, pilih masak sendiri atau beli jadi, lalu tekan Racik Paket Makan.',
      },
      {
        num: '3',
        title: 'Makan, centang, pantau',
        desc: 'Buka resep atau lokasi warung, tandai sudah dimakan — pengeluaran & kalori otomatis tercatat.',
      },
    ],
  },

  onboarding: {
    slides: [
      {
        step: 'BAB 1 DARI 3',
        title: '“Udah makan belum?”',
        desc: 'Di rumah, Ibu nanya itu tiap hari. Di kost, nggak ada. Mulai sekarang Si Nasi yang nanya — pagi, siang, dan malam.',
        bubble: 'Udah makan belum? Aku yang nanya mulai sekarang.',
      },
      {
        step: 'BAB 2 DARI 3',
        title: 'Satu budget, tiga piring.',
        desc: 'Budget harianmu dibagi otomatis: 25% sarapan, 40% makan siang, 35% makan malam — sesuai indeks harga kotamu.',
        bubble: 'Contoh Rp25rb → Rp6.250 pagi · Rp10.000 siang · Rp8.750 malam',
      },
      {
        step: 'BAB 3 DARI 3',
        title: 'Tanggal tua? Tetap makan bener.',
        desc: 'Dashboard ngingetin sisa budget sebelum kamu panik. Mi instan boleh — asal pilihan (maks. 2x seminggu), bukan pelarian.',
        bubble: 'Boleh asal pilihan, bukan pelarian!',
      },
    ],
  },

  auth: {
    title: 'Selamat datang lagi!',
    subtitle:
      'Masuk untuk menyimpan paket makan & riwayat gizimu, atau coba Akun Demo khusus juri.',
    judgeBoxBadge: '★ UNTUK JURI IT COMPETITION 2026',
    judgeBoxDesc:
      'Langsung masuk sebagai Raka Pratama dengan data profil Indramayu, paket harian, & riwayat makan 7 hari tanpa isi form.',
    judgeBoxCta: 'Masuk sebagai Akun Demo',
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
      'Konfigurasi server belum diisi. Aplikasi berjalan dalam Mode Demo Lokal.',
    authRequired: 'Kamu perlu masuk akun dulu untuk menyimpan data ini.',
    invalidCredentials: 'Email atau kata sandi belum cocok. Coba periksa lagi ya.',
    emailAlreadyUsed: 'Email ini sudah terdaftar. Silakan masuk saja.',
    networkFailed: 'Gagal terhubung ke server. Periksa koneksi internetmu lalu coba lagi.',
    validationGeneric: 'Data yang dimasukkan belum valid. Periksa kembali isianmu ya.',
    duplicateLog: 'Catatan makan untuk waktu makan di tanggal tersebut sudah ada.',
    unknown: 'Terjadi kendala sementara di sistem. Silakan coba lagi sebentar lagi.',
  },
} as const;
