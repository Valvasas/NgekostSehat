import type {
  ActivityLevel,
  ImtCategory,
  MealType,
  NutritionGoal,
  PlaceType,
} from '../types/domain';

/**
 * Pusat identitas teks, gaya bahasa, cerita 30 hari / 90 piring, karakter, dan pesan ramah NgekosSehat.
 * Tone of voice: jenaka, kasual, hangat ala tongkrongan anak kost se-Indonesia — tanpa menggurui
 * dan tanpa istilah teknis SRS/lomba di permukaan produk.
 */
export const COPY = {
  brand: {
    name: 'NgekosSehat',
    tagline: 'Kenyang itu direncanakan, bukan pasrah tanggal tua.',
    subTagline: 'Makan bener, dompet nggak meriang.',
    locationDefault: 'Indramayu',
    disclaimer:
      'Dihitung memakai standar IMT Kemenkes RI dan rumus Mifflin-St Jeor. Bukan diagnosis medis — kalau ada keluhan kesehatan, tetap konsultasi ke tenaga medis ya.',
    dataSourceNotice:
      'Patokan harga bahan pangan saat ini memakai pantauan pasar lokal Kab. Indramayu sebagai acuan default (×1) dan otomatis menyesuaikan indeks kota lain seperti Bandung (×1.1) dan Jakarta (×1.3). Menu bertanda sampel masih menunggu survei lapangan lanjutan.',
  },

  characters: {
    raka: {
      name: 'Raka',
      tag: 'Relate banget',
      role: 'Si anak rantau',
      bio: 'Pejuang deadline yang hobi bilang “bentar lagi makan”, tapi sadar-sadar jam 3 sore lambungnya cuma diisi es kopi susu.',
      quote: 'Bentar lagi makan deh… eh, tau-tau udah magrib dan baru minum kopi.',
    },
    siNasi: {
      name: 'Si Nasi',
      tag: 'Suara aplikasi',
      role: 'Kawan sepiring',
      bio: 'Mangkok nasi hangat yang paling bawel soal porsi dan saldo. Biar isi dompet dan isi piring sama-sama waras.',
      quote: 'Udah makan bener belum? Sisa budget hari ini masih aman kok, nggak usah panik.',
      greeting: 'Udah makan bener belum? Sisa budget hari ini masih aman kok, nggak usah panik.',
      lowBudgetWarning:
        'Waduh, budget lagi tipis banget nih. Belum cukup buat 3× makan bener — yuk cari akal bareng.',
      allDoneGreeting:
        'Keren! Tiga piring hari ini udah beres semua. Perut aman, dompet nggak meriang.',
    },
    buTini: {
      name: 'Bu Tini',
      tag: 'Penyelamat perut',
      role: 'Ibu warteg andalan',
      bio: 'Simbol semua ibu warteg baik hati di dekat kampus yang porsinya nggak pelit dan harganya masih masuk akal anak kost.',
      quote: 'Makan dulu, Nak. Nasi tambah gratis asal jangan skip sayur.',
      greeting: 'Makan dulu, Nak. Nasi tambah gratis asal jangan skip sayur.',
      thanksContribution:
        'Makasih infonya ya, Nak! Anak kost lain pasti kebantu nemu warung jujur kayak gini.',
    },
    miKriting: {
      name: 'Mi Kriting',
      tag: 'Bukan musuh',
      role: 'Godaan jam 11 malam',
      bio: 'Tidak pernah dimusuhi. Ia teman begadang yang sah — asal lagi pengen (maks. 2× seminggu pakai telur atau sayur), bukan karena kepepet.',
      quote: 'Udah, seduh aku aja. Lima menit kelar, wangi se-lorong kost!',
      temptation: 'Udah, seduh aku aja. Lima menit kelar, wangi se-lorong kost!',
      rule: 'Mi instan boleh — asal lagi pengen (maks. 2×/minggu), bukan karena kepepet.',
    },
  },

  landing: {
    heroOverline: 'Teman sepiring anak rantau se-Indonesia',
    heroTitleLine1: 'Makan bener,',
    heroTitleLine2: 'dompet nggak meriang.',
    heroDesc:
      'Di rumah ada Ibu yang nanya “udah makan belum?”. Di kost, sadar-sadar jam 3 sore perut cuma diisi kopi. NgekosSehat racikin paket 3× makan bergizi sesuai budget harianmu — pakai acuan harga pasar nyata biar tanggal 28 rasanya tetap kayak tanggal 1.',
    heroPrimaryCta: 'Racik paket gratis',
    heroSecondaryCta: 'Cek gizi 30 detik',
    heroBubble:
      'Budget Rp25rb hari ini? Santai — dapat 3 piring beneran, masih balik Rp1.000 buat parkir.',
    stigmaStrike: 'Katanya, anak kost tanggal 20 ke atas ya akrab sama mi instan.',
    stigmaFlip: 'Kata kami: jago ngatur piring sampai akhir bulan.',
    stigmaHand: 'boleh kok nyeruput mi, asal lagi pengen — bukan karena kepepet.',
    metrics: [
      {
        value: '25 · 40 · 35%',
        label: 'Jatah sarapan, siang, dan malam dibagi otomatis tanpa pusing',
      },
      {
        value: '39 menu · 24 bahan',
        label: 'Pilihan lauk kost dengan acuan harga eceran pasar nyata',
      },
      { value: 'Rp14–50rb', label: 'Fleksibel ngikutin tebal-tipisnya kiriman tiap hari' },
      {
        value: 'Maks. 5 langkah',
        label: 'Resep anti-ribet, cukup modal rice cooker atau kompor kost',
      },
    ],
    storyTitle: '30 hari, 90 piring, drama satu anak rantau.',
    storySubtitle:
      'Kenalan sama Raka di bulan pertamanya ngekos. Dari euforia kiriman baru turun sampai godaan mi jam 11 malam — tiap babnya adalah jurus NgekosSehat.',
    chapters: [
      {
        chapter: 1 as const,
        bab: 'Bab 1',
        month: 'NOV',
        day: '1',
        weekday: 'Sen',
        title: 'Tanggal Muda',
        desc: 'Kiriman baru mendarat, kopi susu tiap sore. Si Nasi melotot dari balik buku: “Saldo penuh, tapi gizimu kosong nih.”',
        tag: 'Cek Gizi',
      },
      {
        chapter: 2 as const,
        bab: 'Bab 2',
        month: 'NOV',
        day: '10',
        weekday: 'Rab',
        title: 'Tiga Piring',
        desc: 'Rp25rb dibagi tiga: pagi, siang, malam. Raka lulus ujian perdana masak telur dadar tanpa gosong.',
        tag: 'Racik 3 Piring',
      },
      {
        chapter: 3 as const,
        bab: 'Bab 3',
        month: 'NOV',
        day: '28',
        weekday: 'Sab',
        title: 'Tanggal Tua',
        desc: 'Mi Kriting ngikik dari ujung meja. Untung dashboard ngingetin sisa budget masih aman sampai awal bulan.',
        tag: 'Rem Tanggal Tua',
      },
      {
        chapter: 4 as const,
        bab: 'Bab 4',
        month: 'NOV',
        day: '30',
        weekday: 'Sen',
        title: 'Warteg Bu Tini',
        desc: 'Nemu warteg jujur yang sayurnya seger dan nasinya nggak pelit. Langsung ditandain biar sekost ikut kenyang.',
        tag: 'Radar Warteg',
      },
    ],
    bentoTitle: 'Lima jurus biar kenyang terus sampai kiriman turun',
    bentoSubtitle:
      'Dari hitung kebutuhan kalori, racik menu 3× makan, sampai cari warteg jujur dekat kampus — semua di satu meja biar hidup kost nggak drama.',
    calcTitle: 'Cek badan & jatah piringmu dalam 30 detik',
    calcSubtitle:
      'Hitung IMT (Kemenkes RI) dan target kalori harian (Mifflin-St Jeor) tanpa bikin akun. Mau langsung diracikin menu? Baru deh simpan hasilnya.',
    calcHandNote: 'tenang, datamu belum disimpan sebelum daftar kok',
    stepsTitle: 'Tiga kebiasaan receh, efeknya kerasa sebulan',
    steps: [
      {
        num: '1',
        title: 'Kenalan bentar soal badan & dompet',
        desc: 'Isi berat, tinggi, usia, aktivitas, dan kota kost. Sekali isi, langsung kelihatan IMT dan target kalori harianmu.',
      },
      {
        num: '2',
        title: 'Sebutin jatah makan hari ini',
        desc: 'Misal Rp25.000, pilih tim masak sendiri, beli jadi, atau campur — lalu tekan Racik Paket Makan.',
      },
      {
        num: '3',
        title: 'Makan, centang, tidur tenang',
        desc: 'Cek resep ringkas atau radar warteg, tandai udah dimakan — kalori dan sisa uang otomatis tercatat rapi.',
      },
    ],
  },

  onboarding: {
    slides: [
      {
        step: 'Bab 1 dari 3',
        title: '“Udah makan bener belum?”',
        desc: 'Di rumah ada Ibu yang cerewet soal makan. Di kost, tau-tau udah sore dan baru ngopi. Mulai sekarang Si Nasi yang ngingetin — pagi, siang, dan malam.',
        bubble: 'Sini, aku yang nanya mulai hari ini.',
      },
      {
        step: 'Bab 2 dari 3',
        title: 'Satu budget, tiga piring beneran.',
        desc: 'Uang makan harianmu otomatis dibagi 25% sarapan, 40% makan siang, dan 35% makan malam — ngikutin indeks harga kota kostmu.',
        bubble: 'Rp25rb langsung kebagi tiga porsi aman',
      },
      {
        step: 'Bab 3 dari 3',
        title: 'Tanggal tua? Dompet tetap selow.',
        desc: 'Alarm budget ngingetin sebelum saldo terjun bebas. Mi instan tetap boleh kok — asal lagi pengen (maks. 2× seminggu), bukan karena kepepet.',
        bubble: 'Sah buat nemenin begadang, bukan tiap hari.',
      },
    ],
  },

  auth: {
    title: 'Balik lagi ke meja makan',
    subtitle: 'Masuk untuk lanjutin jurnal 90 piringmu, atau langsung intip pakai akun demo.',
    judgeBoxTitle: 'Mau nyoba cepat tanpa daftar?',
    judgeBoxDesc:
      'Pakai tombol 1-klik atau salin kredensial di bawah untuk langsung merasakan alur mahasiswa maupun meja kurasi admin.',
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
    sangat_kurus:
      'Yuk tambah asupan pelan-pelan pakai lauk padat protein biar badan lebih bertenaga.',
    kurus: 'Boleh tambah porsi lauk dan nasi seimbang biar nggak gampang oleng pas kuliah pagi.',
    normal: 'Cakep, udah seimbang! Jaga ritme 3× makan teratur dan jangan musuhin sayur.',
    gemuk: 'Atur porsi karbo pelan-pelan, perbanyak sayur dan lauk tumis, rebus, atau kukus.',
    obesitas: 'Fokus defisit kalori santai — jangan sampai skip sarapan karena malah kalap malam.',
  } satisfies Record<ImtCategory, string>,

  activityLabels: {
    sangat_jarang: 'Rebahan produktif (banyak duduk / tugas kost)',
    ringan: 'Ringan (jalan ke kampus 1–3×/minggu)',
    sedang: 'Sedang (olahraga 3–5×/minggu)',
    berat: 'Berat (olahraga / aktivitas fisik rutin)',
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
    loadingMenu: 'Lagi nyiapin tiga piring yang pas di perut dan dompetmu...',
    emptyTitle: 'Yah, belum ada isinya nih',
    emptySubtitle: 'Coba ubah filter pencarian atau muat ulang sebentar ya.',
    offlineTitle: 'Sinyalnya lagi ngambek nih',
    offlineSubtitle: 'Data terakhir yang tersimpan di perangkatmu akan ditampilkan dulu kalau ada.',
    cacheNotice: 'Menampilkan catatan tersimpan terakhir karena koneksi lagi putus-nyambung.',
  },

  errors: {
    supabaseNotConfigured: 'Koneksi server belum aktif. Aplikasi jalan lancar di Mode Lokal.',
    authRequired: 'Masuk akun dulu ya biar perubahanmu kesimpan aman.',
    invalidCredentials: 'Email atau kata sandi belum cocok. Cek lagi ketikannya ya.',
    emailAlreadyUsed: 'Email ini udah pernah daftar. Langsung masuk aja yuk.',
    networkFailed: 'Gagal nyambung ke server. Cek sinyalmu sebentar lalu coba lagi.',
    validationGeneric: 'Ada isian yang belum pas nih. Cek lagi sebentar ya.',
    duplicateLog: 'Makan di jam itu buat tanggal tersebut udah kamu catat.',
    unknown: 'Lagi ada kendala kecil di sistem. Coba ulang sebentar lagi ya.',
  },
} as const;
