import { toLocalISODate } from '../lib/format';
import { safeStorageGet, safeStorageRemove, safeStorageSet } from '../lib/storage';
import {
  applyCommodityPriceChangeToMenus,
  calculateSuggestedPortionPrice,
} from '../services/pricing';
import type {
  City,
  FoodCommodityCategory,
  FoodPriceItem,
  FoodPriceReport,
  MealLog,
  MealType,
  MenuItem,
  Place,
  PlaceStatus,
  PlaceType,
  PriceReportStatus,
  UserProfile,
  UserRole,
} from '../types/domain';

/**
 * Penyimpanan lokal (`localStorage` + `sessionStorage`) sebagai fallback otomatis
 * ketika `.env` Supabase belum diisi.
 *
 * Mencakup:
 * - Account Registry nyata (validasi email terdaftar, password cocok, role `user` / `admin`)
 * - 24 patokan harga bahan pangan pokok sekitar Kab. Indramayu
 * - 42 menu anak kost (termasuk opsi ramah rice cooker, tanpa masak, dan ramah maag)
 * - 12 lokasi pasar/warung `approved` + 2 antrean `pending` & antrean laporan harga pasar
 */

export interface LocalAuthUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
}

interface StoredAccount extends LocalAuthUser {
  password: string;
}

const STORAGE_KEYS = {
  accounts: 'ngekossehat:local:accounts:v2',
  user: 'ngekossehat:local:user:v2',
  profiles: 'ngekossehat:local:profiles:v2',
  logs: 'ngekossehat:local:logs:v2',
  places: 'ngekossehat:local:places:v2',
  foodPrices: 'ngekossehat:local:food_prices:v2',
  menus: 'ngekossehat:local:menus:v2',
  priceReports: 'ngekossehat:local:price_reports:v1',
} as const;

export const LOCAL_INDRAMAYU_ID = '11111111-1111-4111-8111-111111111101';
export const LOCAL_DEMO_USER_ID = 'dddddddd-dddd-4ddd-8ddd-dddddddddd01';
export const LOCAL_DEMO_EMAIL = 'raka@ngekossehat.id';
export const LOCAL_DEMO_PASSWORD = 'NgekosRaka2026!';
export const LOCAL_ADMIN_USER_ID = 'dddddddd-dddd-4ddd-8ddd-dddddddddd99';
export const LOCAL_ADMIN_EMAIL = 'admin@ngekossehat.id';
export const LOCAL_ADMIN_PASSWORD = 'AdminNgekos2026!';

const DEFAULT_ACCOUNTS: StoredAccount[] = [
  {
    id: LOCAL_DEMO_USER_ID,
    email: LOCAL_DEMO_EMAIL,
    password: LOCAL_DEMO_PASSWORD,
    displayName: 'Raka Pratama',
    role: 'user',
  },
  {
    id: LOCAL_DEMO_USER_ID,
    email: 'juri.demo@ngekossehat.local',
    password: 'NgekosSehatDemo2026!',
    displayName: 'Raka Pratama',
    role: 'user',
  },
  {
    id: LOCAL_ADMIN_USER_ID,
    email: LOCAL_ADMIN_EMAIL,
    password: LOCAL_ADMIN_PASSWORD,
    displayName: 'Admin Verifikator',
    role: 'admin',
  },
];

export const LOCAL_BANDUNG_ID = '11111111-1111-4111-8111-111111111102';
export const LOCAL_JAKARTA_ID = '11111111-1111-4111-8111-111111111103';
export const LOCAL_CIREBON_ID = '11111111-1111-4111-8111-111111111104';
export const LOCAL_JOGJA_ID = '11111111-1111-4111-8111-111111111105';
export const LOCAL_SEMARANG_ID = '11111111-1111-4111-8111-111111111106';

export const SAMPLE_CITIES: City[] = [
  { id: LOCAL_INDRAMAYU_ID, name: 'Indramayu', province: 'Jawa Barat', priceIndex: 1.0 },
  { id: LOCAL_CIREBON_ID, name: 'Cirebon', province: 'Jawa Barat', priceIndex: 1.02 },
  { id: LOCAL_JOGJA_ID, name: 'Yogyakarta', province: 'DI Yogyakarta', priceIndex: 0.95 },
  { id: LOCAL_SEMARANG_ID, name: 'Semarang', province: 'Jawa Tengah', priceIndex: 1.05 },
  { id: LOCAL_BANDUNG_ID, name: 'Bandung', province: 'Jawa Barat', priceIndex: 1.1 },
  { id: LOCAL_JAKARTA_ID, name: 'Jakarta', province: 'DKI Jakarta', priceIndex: 1.3 },
];

export const SAMPLE_FOOD_PRICES: FoodPriceItem[] = [
  {
    id: '44444444-4444-4444-8444-444444440001',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Beras Medium Lokal',
    category: 'pokok',
    unit: 'kg',
    priceIdr: 13500,
    portionAmount: '100 g',
    portionPriceIdr: 1350,
    marketSource: 'Pasar Kertasemaya & Terisi',
    referenceNote: 'Pantauan lokal Rp12.000–Rp13.500/kg',
  },
  {
    id: '44444444-4444-4444-8444-444444440002',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Beras Premium Indramayu',
    category: 'pokok',
    unit: 'kg',
    priceIdr: 15000,
    portionAmount: '100 g',
    portionPriceIdr: 1500,
    marketSource: 'Pasar Baru Indramayu',
    referenceNote: 'Estimasi kualitas atas sekitar Rp15.000/kg',
  },
  {
    id: '44444444-4444-4444-8444-444444440003',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Telur Ayam Ras',
    category: 'protein',
    unit: 'kg (±16 btr)',
    priceIdr: 29500,
    portionAmount: '1 butir',
    portionPriceIdr: 1900,
    marketSource: 'Terisi, Krangkeng & Kertasemaya',
    referenceNote: 'Rentang pantauan Rp28.000–Rp30.000/kg',
  },
  {
    id: '44444444-4444-4444-8444-444444440004',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Daging Ayam Ras Segar',
    category: 'protein',
    unit: 'kg',
    priceIdr: 36000,
    portionAmount: '80 g',
    portionPriceIdr: 2900,
    marketSource: 'Terisi, Krangkeng & Kertasemaya',
    referenceNote: 'Rentang pantauan Rp31.000–Rp40.000/kg',
  },
  {
    id: '44444444-4444-4444-8444-444444440005',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Ikan Tongkol Pantura',
    category: 'protein',
    unit: 'kg',
    priceIdr: 30000,
    portionAmount: '1 potong (100 g)',
    portionPriceIdr: 3000,
    marketSource: 'Pasar Baru Karangampel',
    referenceNote: 'Estimasi eceran ikan laut lokal',
  },
  {
    id: '44444444-4444-4444-8444-444444440006',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Ikan Kembung Segar',
    category: 'protein',
    unit: 'kg',
    priceIdr: 34000,
    portionAmount: '1 ekor sedang',
    portionPriceIdr: 4250,
    marketSource: 'Pasar Baru Indramayu',
    referenceNote: 'Estimasi rata-rata 8 ekor/kg',
  },
  {
    id: '44444444-4444-4444-8444-444444440007',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Ikan Lele Lokal',
    category: 'protein',
    unit: 'kg',
    priceIdr: 26000,
    portionAmount: '1 ekor sedang',
    portionPriceIdr: 3250,
    marketSource: 'Pasar Daerah Jatibarang',
    referenceNote: 'Estimasi rata-rata 8 ekor/kg',
  },
  {
    id: '44444444-4444-4444-8444-444444440008',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Tempe Kedelai Lokal',
    category: 'protein',
    unit: 'papan (350 g)',
    priceIdr: 5000,
    portionAmount: '1/3 papan',
    portionPriceIdr: 1700,
    marketSource: 'Pasar Pagi Lohbener',
    referenceNote: 'Sumber protein nabati termurah',
  },
  {
    id: '44444444-4444-4444-8444-444444440009',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Tahu Putih Lokal',
    category: 'protein',
    unit: 'bungkus (10 ptg)',
    priceIdr: 6000,
    portionAmount: '2 potong',
    portionPriceIdr: 1200,
    marketSource: 'Pasar Pagi Lohbener',
    referenceNote: 'Cocok kukus rice cooker atau tumis',
  },
  {
    id: '44444444-4444-4444-8444-444444440010',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Mi Instan Kemasan',
    category: 'pokok',
    unit: 'bungkus',
    priceIdr: 3100,
    portionAmount: '1 bungkus',
    portionPriceIdr: 3100,
    marketSource: 'Warung Kelontong Lohbener',
    referenceNote: 'Dibatasi maks. 2x seminggu di algoritma',
  },
  {
    id: '44444444-4444-4444-8444-444444440011',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Kangkung Segar',
    category: 'sayur',
    unit: 'ikat',
    priceIdr: 3000,
    portionAmount: '1/2 ikat',
    portionPriceIdr: 1500,
    marketSource: 'Pasar Pagi Lohbener',
    referenceNote: 'Estimasi eceran pagi hari',
  },
  {
    id: '44444444-4444-4444-8444-444444440012',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Bayam Hijau',
    category: 'sayur',
    unit: 'ikat',
    priceIdr: 3000,
    portionAmount: '1/2 ikat',
    portionPriceIdr: 1500,
    marketSource: 'Pasar Pagi Lohbener',
    referenceNote: 'Estimasi eceran pagi hari',
  },
  {
    id: '44444444-4444-4444-8444-444444440013',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Sawi Hijau / Pakcoy',
    category: 'sayur',
    unit: 'ikat',
    priceIdr: 4000,
    portionAmount: '1/3 ikat',
    portionPriceIdr: 1350,
    marketSource: 'Pasar Baru Indramayu',
    referenceNote: 'Pelengkap mi instan & tumisan',
  },
  {
    id: '44444444-4444-4444-8444-444444440014',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Paket Sayur Sop / Capcay',
    category: 'sayur',
    unit: 'bungkus',
    priceIdr: 4000,
    portionAmount: '1/2 bungkus',
    portionPriceIdr: 2000,
    marketSource: 'Pasar Daerah Jatibarang',
    referenceNote: 'Isi wortel, kol, buncis, daun bawang',
  },
  {
    id: '44444444-4444-4444-8444-444444440015',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Minyak Goreng (Minyakita)',
    category: 'bumbu',
    unit: 'liter',
    priceIdr: 16000,
    portionAmount: '15 ml (1 sdm)',
    portionPriceIdr: 250,
    marketSource: 'Terisi & Krangkeng',
    referenceNote: 'Pantauan lokal Rp16.000–Rp18.000/liter',
  },
  {
    id: '44444444-4444-4444-8444-444444440016',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Bawang Merah Pantura',
    category: 'bumbu',
    unit: 'kg',
    priceIdr: 36000,
    portionAmount: '15 g',
    portionPriceIdr: 540,
    marketSource: 'Kertasemaya & Terisi',
    referenceNote: 'Rentang Rp36.000–Rp48.000 saat cuaca buruk',
  },
  {
    id: '44444444-4444-4444-8444-444444440017',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Bawang Putih',
    category: 'bumbu',
    unit: 'kg',
    priceIdr: 38000,
    portionAmount: '10 g',
    portionPriceIdr: 380,
    marketSource: 'Terisi & Pasar Baru',
    referenceNote: 'Rentang pantauan Rp28.000–Rp42.000/kg',
  },
  {
    id: '44444444-4444-4444-8444-444444440018',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Cabai Merah / Rawit',
    category: 'bumbu',
    unit: 'kg',
    priceIdr: 36000,
    portionAmount: '15 g',
    portionPriceIdr: 540,
    marketSource: 'Pasar Terisi & Karangampel',
    referenceNote: 'Fluktuatif; pantauan Rp32.000–Rp60.000/kg',
  },
  {
    id: '44444444-4444-4444-8444-444444440019',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Gula Pasir Curah / Kemasan',
    category: 'bumbu',
    unit: 'kg',
    priceIdr: 17500,
    portionAmount: '15 g (1 sdm)',
    portionPriceIdr: 265,
    marketSource: 'Pasar Baru Indramayu & Terisi',
    referenceNote: 'Pantauan eceran Rp17.000–Rp18.000/kg',
  },
  {
    id: '44444444-4444-4444-8444-444444440020',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Kecap Manis Refill',
    category: 'bumbu',
    unit: 'pouch (210 ml)',
    priceIdr: 11000,
    portionAmount: '15 ml (1 sdm)',
    portionPriceIdr: 785,
    marketSource: 'Warung Kelontong Lohbener',
    referenceNote: 'Bumbu wajib orek tempe & tahu bacem',
  },
  {
    id: '44444444-4444-4444-8444-444444440021',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Wortel Segar',
    category: 'sayur',
    unit: 'kg',
    priceIdr: 14000,
    portionAmount: '75 g (1 buah kecil)',
    portionPriceIdr: 1050,
    marketSource: 'Pasar Daerah Jatibarang',
    referenceNote: 'Sumber vitamin A murah untuk sop & tumis',
  },
  {
    id: '44444444-4444-4444-8444-444444440022',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Kol / Kubis Segar',
    category: 'sayur',
    unit: 'kg',
    priceIdr: 10000,
    portionAmount: '100 g',
    portionPriceIdr: 1000,
    marketSource: 'Pasar Pagi Lohbener',
    referenceNote: 'Tahan lama di kost, cocok lalapan & sop',
  },
  {
    id: '44444444-4444-4444-8444-444444440023',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Pisang Lokal (Ambon/Kepok)',
    category: 'pokok',
    unit: 'sisir (±12 bh)',
    priceIdr: 14000,
    portionAmount: '1 buah',
    portionPriceIdr: 1150,
    marketSource: 'Pasar Pagi Lohbener',
    referenceNote: 'Camilan sehat & teman oatmeal pagi',
  },
  {
    id: '44444444-4444-4444-8444-444444440024',
    cityId: LOCAL_INDRAMAYU_ID,
    commodity: 'Susu Kedelai / UHT Kotak',
    category: 'protein',
    unit: 'kotak (200 ml)',
    priceIdr: 5500,
    portionAmount: '1 kotak',
    portionPriceIdr: 5500,
    marketSource: 'Minimarket & Warung Lohbener',
    referenceNote: 'Tambahan kalsium & protein praktis pagi',
  },
];

function makeSampleMenu(
  id: string,
  name: string,
  mealType: MealType,
  priceIdr: number,
  kcal: number,
  proteinG: number,
  carbsG: number,
  fatG: number,
  ingredients: MenuItem['ingredients'],
  steps: string[],
  tags: string[],
  isInstantNoodle = false,
  verified = false,
): MenuItem {
  return {
    id,
    cityId: LOCAL_INDRAMAYU_ID,
    name,
    mealType,
    priceIdr,
    kcal,
    proteinG,
    carbsG,
    fatG,
    ingredients,
    steps,
    tags,
    isInstantNoodle,
    verified,
    source: verified ? 'patokan_pasar_indramayu_2026' : 'sample',
  };
}

export const SAMPLE_MENUS: MenuItem[] = [
  // SARAPAN (11 menu)
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220101',
    'Oatmeal Pisang + Telur Rebus',
    'sarapan',
    5000,
    390,
    14,
    58,
    9.5,
    [
      { name: 'Oat instan', amount: '50 g', estimatedPriceIdr: 2000 },
      { name: 'Pisang lokal', amount: '1 buah', estimatedPriceIdr: 1100 },
      { name: 'Telur ayam ras', amount: '1 butir', estimatedPriceIdr: 1900 },
    ],
    [
      'Seduh oat dengan air panas 3 menit.',
      'Rebus telur 8 menit lalu kupas.',
      'Iris pisang di atas oat hangat, sajikan.',
    ],
    ['masak_sendiri', 'pakai_telur', 'hemat'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220102',
    'Nasi Telur Dadar + Tumis Kangkung',
    'sarapan',
    6000,
    520,
    18,
    68,
    17,
    [
      { name: 'Beras medium lokal', amount: '100 g', estimatedPriceIdr: 1350 },
      { name: 'Telur ayam ras', amount: '1 butir', estimatedPriceIdr: 1900 },
      { name: 'Kangkung segar', amount: '1/2 ikat', estimatedPriceIdr: 1500 },
      { name: 'Bawang, cabai & minyak', amount: 'secukupnya', estimatedPriceIdr: 1250 },
    ],
    [
      'Masak beras di rice cooker sambil menyiapkan bahan.',
      'Kocok telur dengan irisan bawang dan sejumput garam.',
      'Dadar telur di wajan lalu sisihkan.',
      'Tumis bawang dan kangkung 2 menit sampai layu.',
      'Sajikan nasi hangat, telur dadar, dan tumis kangkung.',
    ],
    ['masak_sendiri', 'pakai_telur', 'pakai_sayur'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220103',
    'Nasi Uduk + Telur Balado',
    'sarapan',
    7000,
    540,
    16.5,
    72,
    18,
    [
      { name: 'Nasi uduk porsi pagi', amount: '1 porsi', estimatedPriceIdr: 4000 },
      { name: 'Telur balado', amount: '1 butir', estimatedPriceIdr: 3000 },
    ],
    ['Beli porsi pagi di warung sarapan terdekat.', 'Tambahkan irisan timun segar bila tersedia.'],
    ['beli_jadi', 'pakai_telur'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220104',
    'Bubur Kacang Hijau + Roti Tawar',
    'sarapan',
    5500,
    430,
    13,
    74,
    7,
    [
      { name: 'Bubur kacang hijau', amount: '1 mangkok', estimatedPriceIdr: 4000 },
      { name: 'Roti tawar', amount: '1 lembar', estimatedPriceIdr: 1500 },
    ],
    [
      'Beli bubur kacang hijau hangat tanpa santan berlebih.',
      'Sajikan bersama 1 lembar roti tawar.',
    ],
    ['beli_jadi', 'hemat'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220105',
    'Nasi + Tahu Kukus + Kecap Cabai',
    'sarapan',
    3500,
    370,
    12,
    62,
    7.5,
    [
      { name: 'Beras medium lokal', amount: '100 g', estimatedPriceIdr: 1350 },
      { name: 'Tahu putih lokal', amount: '2 potong', estimatedPriceIdr: 1200 },
      { name: 'Kecap & cabai rawit', amount: 'secukupnya', estimatedPriceIdr: 950 },
    ],
    [
      'Kukus tahu di atas nasi rice cooker yang hampir matang.',
      'Iris cabai rawit lalu campur kecap manis.',
      'Sajikan bersama nasi hangat.',
    ],
    ['masak_sendiri', 'hemat'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220106',
    'Roti Gandum + Telur Orak-Arik + Tomat',
    'sarapan',
    6500,
    410,
    17.5,
    45,
    15,
    [
      { name: 'Roti tawar gandum', amount: '2 lembar', estimatedPriceIdr: 3400 },
      { name: 'Telur ayam ras', amount: '1 butir', estimatedPriceIdr: 1900 },
      { name: 'Tomat segar', amount: '1 buah', estimatedPriceIdr: 1200 },
    ],
    [
      'Orak-arik telur dengan sedikit minyak.',
      'Panggang roti sebentar di teflon.',
      'Sajikan bersama irisan tomat segar.',
    ],
    ['masak_sendiri', 'pakai_telur'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220107',
    'Bubur Ayam Kampung Porsi Sedang',
    'sarapan',
    8000,
    460,
    21,
    61,
    13,
    [{ name: 'Bubur ayam lengkap', amount: '1 porsi', estimatedPriceIdr: 8000 }],
    ['Pesan bubur ayam tanpa kerupuk berlebih dan minta ekstra daun bawang.'],
    ['beli_jadi', 'protein_tinggi'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220108',
    'Nasi Goreng Kampung + Timun',
    'sarapan',
    7500,
    560,
    15,
    74,
    20,
    [
      { name: 'Nasi putih dingin', amount: '1 piring', estimatedPriceIdr: 1500 },
      { name: 'Telur ayam ras', amount: '1 butir', estimatedPriceIdr: 1900 },
      { name: 'Bumbu bawang & kecap', amount: '1 porsi', estimatedPriceIdr: 2100 },
      { name: 'Timun', amount: '1/2 buah', estimatedPriceIdr: 2000 },
    ],
    [
      'Tumis bawang merah dan bawang putih halus.',
      'Masukkan telur lalu orak-arik.',
      'Masukkan nasi dan kecap, aduk cepat 3 menit.',
      'Sajikan dengan irisan timun.',
    ],
    ['masak_sendiri', 'pakai_telur'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220109',
    'Lontong Sayur Labu + Telur Setengah',
    'sarapan',
    6500,
    470,
    13.5,
    65,
    15.5,
    [
      { name: 'Lontong sayur', amount: '1 porsi', estimatedPriceIdr: 5000 },
      { name: 'Telur rebus', amount: '1/2 butir', estimatedPriceIdr: 1500 },
    ],
    ['Beli di lapak sarapan pagi sekitar kampus/kost.'],
    ['beli_jadi', 'pakai_sayur'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220110',
    'Nasi + Tempe Goreng + Sambal Tomat',
    'sarapan',
    4500,
    440,
    14.5,
    64,
    12,
    [
      { name: 'Beras medium lokal', amount: '100 g', estimatedPriceIdr: 1350 },
      { name: 'Tempe kedelai lokal', amount: '1/3 papan', estimatedPriceIdr: 1700 },
      { name: 'Tomat, cabai & minyak', amount: '1 porsi', estimatedPriceIdr: 1450 },
    ],
    [
      'Masak nasi di rice cooker.',
      'Goreng tempe berbalut garam ketumbar.',
      'Sajikan dengan sambal tomat segar.',
    ],
    ['masak_sendiri', 'hemat'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220111',
    'Mi Instan Rebus + Telur + Sawi Hijau',
    'sarapan',
    6350,
    510,
    15,
    62,
    19,
    [
      { name: 'Mi instan kemasan', amount: '1 bungkus', estimatedPriceIdr: 3100 },
      { name: 'Telur ayam ras', amount: '1 butir', estimatedPriceIdr: 1900 },
      { name: 'Sawi hijau / pakcoy', amount: '1/3 ikat', estimatedPriceIdr: 1350 },
    ],
    [
      'Didihkan air lalu masukkan telur agar matang sempurna.',
      'Masukkan mi dan potongan sawi hijau.',
      'Masak 3 menit, tuang bumbu secukupnya.',
    ],
    ['masak_sendiri', 'pakai_telur', 'pakai_sayur'],
    true,
    true,
  ),

  // MAKAN SIANG (11 menu)
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220201',
    'Nasi Warteg: Tongkol Balado + Sayur Asem',
    'siang',
    9500,
    780,
    28,
    96,
    24,
    [
      { name: 'Nasi putih', amount: '1.5 porsi', estimatedPriceIdr: 3000 },
      { name: 'Ikan tongkol balado', amount: '1 potong', estimatedPriceIdr: 4500 },
      { name: 'Sayur asem', amount: '1 mangkok kecil', estimatedPriceIdr: 2000 },
    ],
    ['Pilih potongan tongkol bagian daging dan kuah sayur asem segar.'],
    ['beli_jadi', 'protein_tinggi', 'pakai_sayur'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220202',
    'Nasi + Ayam Goreng + Lalapan Timun Kol',
    'siang',
    10000,
    820,
    30,
    94,
    28,
    [
      { name: 'Nasi putih', amount: '1 porsi', estimatedPriceIdr: 3000 },
      { name: 'Ayam goreng serundeng', amount: '1 potong', estimatedPriceIdr: 6000 },
      { name: 'Lalapan & sambal', amount: '1 porsi', estimatedPriceIdr: 1000 },
    ],
    ['Pesan ayam bagian dada atau paha dengan lalapan segar.'],
    ['beli_jadi', 'protein_tinggi'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220203',
    'Nasi + Tempe Mendoan + Sayur Lodeh',
    'siang',
    8000,
    740,
    20,
    102,
    23,
    [
      { name: 'Nasi putih', amount: '1 porsi', estimatedPriceIdr: 3000 },
      { name: 'Tempe mendoan', amount: '2 potong', estimatedPriceIdr: 2500 },
      { name: 'Sayur lodeh', amount: '1 porsi', estimatedPriceIdr: 2500 },
    ],
    ['Pilih sayur lodeh dengan isian labu dan kacang panjang.'],
    ['beli_jadi', 'pakai_sayur'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220204',
    'Nasi Pecel Sayur + Telur Dadar',
    'siang',
    8500,
    690,
    21,
    90,
    22,
    [
      { name: 'Nasi putih', amount: '1 porsi', estimatedPriceIdr: 2500 },
      { name: 'Sayur pecel & bumbu kacang', amount: '1 porsi', estimatedPriceIdr: 3500 },
      { name: 'Telur dadar', amount: '1 butir', estimatedPriceIdr: 2500 },
    ],
    [
      'Campur bayam, tauge, dan kacang panjang rebus.',
      'Siram bumbu kacang hangat dan tambahkan telur dadar.',
    ],
    ['beli_jadi', 'pakai_telur', 'pakai_sayur'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220205',
    'Soto Ayam + Nasi + Tauge',
    'siang',
    11000,
    670,
    26,
    82,
    21,
    [
      { name: 'Soto ayam kampung', amount: '1 mangkok', estimatedPriceIdr: 8500 },
      { name: 'Nasi putih', amount: '1 porsi', estimatedPriceIdr: 2500 },
    ],
    ['Tambahkan perasan jeruk nipis dan tauge segar.'],
    ['beli_jadi', 'protein_tinggi'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220206',
    'Nasi + Tumis Ayam Suwir Buncis',
    'siang',
    8000,
    710,
    27,
    88,
    19,
    [
      { name: 'Beras medium lokal', amount: '130 g', estimatedPriceIdr: 1750 },
      { name: 'Daging ayam ras segar', amount: '80 g', estimatedPriceIdr: 2900 },
      { name: 'Paket sayur sop / buncis', amount: '1/2 bungkus', estimatedPriceIdr: 2000 },
      { name: 'Bawang & minyak goreng', amount: 'secukupnya', estimatedPriceIdr: 1350 },
    ],
    [
      'Masak nasi terlebih dahulu.',
      'Tumis bawang putih hingga harum.',
      'Masukkan potongan dada ayam sampai berubah warna.',
      'Masukkan buncis dan saus tiram, aduk 3 menit.',
      'Sajikan hangat bersama nasi.',
    ],
    ['masak_sendiri', 'protein_tinggi', 'pakai_sayur'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220207',
    'Gado-gado + Lontong + Telur Rebus',
    'siang',
    9500,
    640,
    20,
    78,
    24,
    [
      { name: 'Sayuran rebus & tahu tempe', amount: '1 porsi', estimatedPriceIdr: 5500 },
      { name: 'Lontong', amount: '1 buah', estimatedPriceIdr: 2000 },
      { name: 'Telur rebus', amount: '1 butir', estimatedPriceIdr: 2000 },
    ],
    ['Minta bumbu kacang ulek secukupnya tanpa terlalu banyak kerupuk.'],
    ['beli_jadi', 'pakai_sayur', 'pakai_telur'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220208',
    'Nasi + Orek Tempe + Telur Ceplok',
    'siang',
    6800,
    730,
    22,
    95,
    22,
    [
      { name: 'Beras medium lokal', amount: '130 g', estimatedPriceIdr: 1750 },
      { name: 'Tempe kedelai lokal', amount: '1/3 papan', estimatedPriceIdr: 1700 },
      { name: 'Telur ayam ras', amount: '1 butir', estimatedPriceIdr: 1900 },
      { name: 'Bawang, cabai & minyak', amount: 'secukupnya', estimatedPriceIdr: 1450 },
    ],
    [
      'Potong dadu tempe lalu tumis dengan bawang, cabai, dan kecap.',
      'Ceplok 1 butir telur di wajan yang sama.',
      'Sajikan bersama nasi hangat.',
    ],
    ['masak_sendiri', 'pakai_telur', 'hemat'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220209',
    'Nasi + Lele Goreng + Sayur Sop',
    'siang',
    10500,
    760,
    27.5,
    89,
    26,
    [
      { name: 'Nasi putih', amount: '1 porsi', estimatedPriceIdr: 3000 },
      { name: 'Ikan lele goreng', amount: '1 ekor', estimatedPriceIdr: 5500 },
      { name: 'Sayur sop wortel kol', amount: '1 porsi', estimatedPriceIdr: 2000 },
    ],
    ['Pesan lele ukuran sedang beserta sayur sop bening.'],
    ['beli_jadi', 'protein_tinggi', 'pakai_sayur'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220210',
    'Nasi + Tahu Tempe Kukus + Sayur Bening',
    'siang',
    6150,
    590,
    19,
    92,
    12,
    [
      { name: 'Beras medium lokal', amount: '130 g', estimatedPriceIdr: 1750 },
      { name: 'Tempe & tahu putih', amount: '1 porsi', estimatedPriceIdr: 2900 },
      { name: 'Bayam hijau', amount: '1/2 ikat', estimatedPriceIdr: 1500 },
    ],
    [
      'Masak nasi di rice cooker.',
      'Rebus air dengan bawang merah, masukkan bayam.',
      'Kukus tahu tempe di saringan rice cooker.',
    ],
    ['masak_sendiri', 'pakai_sayur', 'hemat'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220211',
    'Nasi Padang Ayam Pop + Daun Singkong',
    'siang',
    15000,
    860,
    32,
    96,
    31,
    [
      { name: 'Nasi padang', amount: '1 porsi', estimatedPriceIdr: 4000 },
      { name: 'Ayam pop / gulai', amount: '1 potong', estimatedPriceIdr: 9500 },
      { name: 'Daun singkong rebus', amount: '1 porsi', estimatedPriceIdr: 1500 },
    ],
    ['Pesan porsi standar dengan ekstra daun singkong rebus dan sambal ijo.'],
    ['beli_jadi', 'protein_tinggi', 'pakai_sayur'],
  ),

  // MAKAN MALAM (11 menu)
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220301',
    'Nasi + Tahu Tempe Bacem + Sayur Bayam',
    'malam',
    7600,
    680,
    24,
    94,
    19,
    [
      { name: 'Beras medium lokal', amount: '120 g', estimatedPriceIdr: 1620 },
      { name: 'Tahu putih & tempe', amount: '1 porsi', estimatedPriceIdr: 2900 },
      { name: 'Bayam hijau', amount: '1/2 ikat', estimatedPriceIdr: 1500 },
      { name: 'Bawang, gula & kecap', amount: 'secukupnya', estimatedPriceIdr: 1580 },
    ],
    [
      'Rebus tahu dan tempe dengan gula merah, bawang putih, dan ketumbar.',
      'Rebus bayam bening selama 3 menit dengan bawang merah.',
      'Tiriskan dan panggang sebentar tahu tempe di wajan.',
      'Sajikan hangat bersama nasi.',
    ],
    ['masak_sendiri', 'pakai_sayur', 'protein_tinggi'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220302',
    'Nasi + Telur Ceplok + Tumis Tauge Tahu',
    'malam',
    6500,
    620,
    19.5,
    84,
    18,
    [
      { name: 'Beras medium lokal', amount: '120 g', estimatedPriceIdr: 1620 },
      { name: 'Telur ayam ras', amount: '1 butir', estimatedPriceIdr: 1900 },
      { name: 'Tauge & tahu putih', amount: '1 porsi', estimatedPriceIdr: 1800 },
      { name: 'Bawang & minyak', amount: 'secukupnya', estimatedPriceIdr: 1180 },
    ],
    [
      'Ceplok telur di wajan anti lengket.',
      'Tumis bawang putih, tahu dadu, dan tauge 2 menit.',
      'Sajikan di atas nasi hangat.',
    ],
    ['masak_sendiri', 'pakai_telur', 'pakai_sayur', 'hemat'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220303',
    'Capcay Kuah + Telur + Nasi Putih',
    'malam',
    9500,
    640,
    21,
    88,
    16,
    [
      { name: 'Capcay sayur & telur', amount: '1 porsi', estimatedPriceIdr: 7000 },
      { name: 'Nasi putih', amount: '1 porsi', estimatedPriceIdr: 2500 },
    ],
    ['Beli capcay kuah hangat di warung tenda sore/malam.'],
    ['beli_jadi', 'pakai_sayur', 'pakai_telur'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220304',
    'Nasi + Ikan Kembung Goreng + Tumis Labu Siam',
    'malam',
    9250,
    710,
    29,
    86,
    22,
    [
      { name: 'Beras medium lokal', amount: '120 g', estimatedPriceIdr: 1620 },
      { name: 'Ikan kembung segar', amount: '1 ekor sedang', estimatedPriceIdr: 4250 },
      { name: 'Tumis sayur pasar', amount: '1 porsi', estimatedPriceIdr: 2000 },
      { name: 'Bumbu & minyak goreng', amount: 'secukupnya', estimatedPriceIdr: 1380 },
    ],
    [
      'Goreng ikan kembung berbalut garam bawang.',
      'Tumis labu siam cepat dengan bawang merah.',
      'Sajikan bersama nasi hangat.',
    ],
    ['masak_sendiri', 'protein_tinggi', 'pakai_sayur'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220305',
    'Nasi + Sup Telur Wortel Kentang (Rice Cooker)',
    'malam',
    6700,
    590,
    17.5,
    86,
    14,
    [
      { name: 'Beras medium lokal', amount: '110 g', estimatedPriceIdr: 1485 },
      { name: 'Telur ayam ras', amount: '1 butir', estimatedPriceIdr: 1900 },
      { name: 'Paket sayur sop pasar', amount: '1/2 bungkus', estimatedPriceIdr: 2000 },
      { name: 'Bawang & merica', amount: 'secukupnya', estimatedPriceIdr: 1315 },
    ],
    [
      'Rebus potongan wortel dan kentang di panci/rice cooker sampai empuk.',
      'Tuang kocokan telur sambil diaduk perlahan.',
      'Bumbui garam, merica, dan daun bawang; sajikan dengan nasi.',
    ],
    ['masak_sendiri', 'pakai_telur', 'pakai_sayur'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220306',
    'Nasi + Terong Balado + Tempe Penyet',
    'malam',
    7500,
    670,
    18.5,
    92,
    21,
    [
      { name: 'Nasi putih', amount: '1 porsi', estimatedPriceIdr: 2500 },
      { name: 'Terong balado', amount: '1 porsi', estimatedPriceIdr: 2500 },
      { name: 'Tempe penyet', amount: '2 potong', estimatedPriceIdr: 2500 },
    ],
    ['Pilih terong balado yang tidak terlalu berminyak dan tempe goreng hangat.'],
    ['beli_jadi', 'pakai_sayur'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220307',
    'Nasi + Pepes Tahu Jamur + Sayur Bening',
    'malam',
    8000,
    580,
    21.5,
    85,
    13,
    [
      { name: 'Beras medium lokal', amount: '110 g', estimatedPriceIdr: 1485 },
      { name: 'Tahu putih & jamur tiram', amount: '1 porsi', estimatedPriceIdr: 4200 },
      { name: 'Bayam & kemangi', amount: '1 porsi', estimatedPriceIdr: 2315 },
    ],
    [
      'Haluskan tahu, campur jamur tiram suwir, kemangi, dan bawang.',
      'Kukus dalam wadah tahan panas di rice cooker 12 menit.',
      'Sajikan bersama nasi dan sayur bening.',
    ],
    ['masak_sendiri', 'pakai_sayur', 'protein_tinggi'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220308',
    'Kwetiau Kuah Sayur + Telur Orak-Arik',
    'malam',
    9000,
    650,
    18,
    90,
    19,
    [{ name: 'Kwetiau kuah warung', amount: '1 porsi', estimatedPriceIdr: 9000 }],
    ['Pesan kwetiau kuah dengan banyak sawi dan kol, kurangi micin berlebih.'],
    ['beli_jadi', 'pakai_sayur', 'pakai_telur'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220309',
    'Nasi + Telur Rebus Kecap + Lalap Timun',
    'malam',
    4800,
    510,
    14,
    74,
    13,
    [
      { name: 'Beras medium lokal', amount: '110 g', estimatedPriceIdr: 1485 },
      { name: 'Telur ayam ras', amount: '1 butir', estimatedPriceIdr: 1900 },
      { name: 'Timun & kecap manis', amount: '1 porsi', estimatedPriceIdr: 1415 },
    ],
    [
      'Rebus telur 8 menit, belah dua lalu siram kecap dan irisan cabai.',
      'Sajikan dengan nasi dan irisan timun segar.',
    ],
    ['masak_sendiri', 'pakai_telur', 'hemat'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220310',
    'Mi Instan Goreng + Telur + Pakcoy',
    'malam',
    6350,
    560,
    15.5,
    66,
    21,
    [
      { name: 'Mi instan kemasan', amount: '1 bungkus', estimatedPriceIdr: 3100 },
      { name: 'Telur ayam ras', amount: '1 butir', estimatedPriceIdr: 1900 },
      { name: 'Sawi hijau / pakcoy', amount: '1/3 ikat', estimatedPriceIdr: 1350 },
    ],
    [
      'Rebus mi dan potongan pakcoy 3 menit lalu tiriskan.',
      'Ceplok/orak-arik telur di wajan.',
      'Aduk mi, sayuran, dan bumbu secukupnya.',
    ],
    ['masak_sendiri', 'pakai_telur', 'pakai_sayur'],
    true,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220311',
    'Mi Instan Rebus Polos (Tanpa Tambahan)',
    'malam',
    3100,
    380,
    7.5,
    54,
    14,
    [{ name: 'Mi instan kemasan', amount: '1 bungkus', estimatedPriceIdr: 3100 }],
    [
      'Rebus mi hingga matang.',
      'Sajikan sebagai pilihan darurat saat kuota mingguan masih tersedia.',
    ],
    ['masak_sendiri', 'hemat'],
    true,
    false,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220112',
    'Nasi Pecel Sayur + Telur Ceplok',
    'sarapan',
    7500,
    530,
    18,
    70,
    17,
    [
      { name: 'Nasi putih + sayur pecel', amount: '1 porsi', estimatedPriceIdr: 5000 },
      { name: 'Telur ceplok', amount: '1 butir', estimatedPriceIdr: 2500 },
    ],
    [
      'Pesan porsi sayur lengkap (kangkung, tauge, kacang panjang) di warung pecel pagi.',
      'Minta bumbu kacang secukupnya agar kalori tetap seimbang.',
    ],
    ['beli_jadi', 'pakai_telur', 'pakai_sayur'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220113',
    'Roti Gandum + Telur Orak-Arik + Pisang',
    'sarapan',
    6200,
    460,
    16,
    62,
    14,
    [
      { name: 'Roti tawar', amount: '2 lembar', estimatedPriceIdr: 3150 },
      { name: 'Telur ayam ras', amount: '1 butir', estimatedPriceIdr: 1900 },
      { name: 'Pisang lokal', amount: '1 buah', estimatedPriceIdr: 1150 },
    ],
    [
      'Orak-arik telur dengan sedikit margarin/minyak selama 2 menit.',
      'Susun di atas roti tawar, santap bersama pisang lokal.',
    ],
    ['masak_sendiri', 'pakai_telur', 'hemat'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220212',
    'Soto Ayam Bening + Nasi Hangat',
    'siang',
    10000,
    680,
    26,
    82,
    22,
    [
      { name: 'Soto ayam bening suwir', amount: '1 mangkok', estimatedPriceIdr: 7500 },
      { name: 'Nasi putih', amount: '1 porsi', estimatedPriceIdr: 2500 },
    ],
    [
      'Beli soto ayam bening tanpa santan di warung dekat kampus.',
      'Tambahkan perasan jeruk nipis dan tauge segar.',
    ],
    ['beli_jadi', 'protein_tinggi'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220213',
    'Nasi Ayam Geprek Sambal Bawang + Lalapan',
    'siang',
    11000,
    760,
    30,
    84,
    28,
    [
      { name: 'Ayam geprek paha/dada', amount: '1 potong', estimatedPriceIdr: 8000 },
      { name: 'Nasi putih + kol & timun', amount: '1 porsi', estimatedPriceIdr: 3000 },
    ],
    [
      'Pilih potongan ayam dengan lalapan timun dan kol mentah.',
      'Minta sambal terpisah bila lambung sensitif.',
    ],
    ['beli_jadi', 'protein_tinggi'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220312',
    'Nasi Sayur Sop Wortel Kol + Tahu Goreng',
    'malam',
    6500,
    570,
    18,
    78,
    16,
    [
      { name: 'Beras medium lokal', amount: '100 g', estimatedPriceIdr: 1350 },
      { name: 'Paket sayur sop (wortel, kol)', amount: '1/2 bungkus', estimatedPriceIdr: 2000 },
      { name: 'Tahu putih lokal', amount: '3 potong', estimatedPriceIdr: 1800 },
      { name: 'Bawang putih, merica & minyak', amount: 'secukupnya', estimatedPriceIdr: 1350 },
    ],
    [
      'Rebus air di rice cooker/panci lalu masukkan wortel dan bawang putih geprek.',
      'Masukkan kol, daun bawang, garam, dan merica hingga matang.',
      'Goreng atau kukus tahu putih sebagai sumber protein.',
      'Sajikan hangat untuk makan malam yang nyaman di lambung.',
    ],
    ['masak_sendiri', 'pakai_sayur', 'hemat'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220313',
    'Nasi Pepes Ikan Pindang + Sayur Asem',
    'malam',
    9200,
    640,
    28,
    76,
    20,
    [
      { name: 'Nasi putih hangat', amount: '1 porsi', estimatedPriceIdr: 2200 },
      { name: 'Pepes ikan pindang', amount: '1 bungkus', estimatedPriceIdr: 4500 },
      { name: 'Sayur asem porsi warteg', amount: '1 mangkok', estimatedPriceIdr: 2500 },
    ],
    [
      'Pilih pepes ikan kukus di warteg agar lebih rendah minyak di malam hari.',
      'Padukan dengan sayur asem segar untuk tambahan serat.',
    ],
    ['beli_jadi', 'protein_tinggi', 'pakai_sayur'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220113',
    'Roti Tawar + Susu Kedelai / UHT + Pisang',
    'sarapan',
    6000,
    420,
    13,
    64,
    11,
    [
      { name: 'Roti tawar', amount: '2 lembar', estimatedPriceIdr: 1350 },
      { name: 'Susu kedelai / UHT kotak', amount: '1 kotak (200 ml)', estimatedPriceIdr: 3500 },
      { name: 'Pisang lokal', amount: '1 buah', estimatedPriceIdr: 1150 },
    ],
    [
      'Siapkan roti tawar dan pisang segar tanpa perlu kompor.',
      'Minum bersama susu kedelai atau UHT kotak dingin/suhu ruang.',
      'Cocok saat buru-buru ke kelas pagi atau kamar tanpa alat masak.',
    ],
    ['masak_sendiri', 'beli_jadi', 'tanpa_masak', 'hemat'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220213',
    'Nasi + Sup Ayam Wortel Kentang (Rice Cooker)',
    'siang',
    8500,
    690,
    25,
    82,
    18,
    [
      { name: 'Beras medium lokal', amount: '120 g', estimatedPriceIdr: 1750 },
      { name: 'Daging ayam ras segar', amount: '80 g', estimatedPriceIdr: 2900 },
      { name: 'Wortel segar', amount: '75 g', estimatedPriceIdr: 1050 },
      { name: 'Kol & kentang', amount: '1 porsi', estimatedPriceIdr: 1500 },
      { name: 'Bawang putih & garam', amount: 'secukupnya', estimatedPriceIdr: 1300 },
    ],
    [
      'Rebus potongan ayam dan bawang putih geprek di rice cooker sampai empuk.',
      'Masukkan wortel, kol, kentang, garam, dan sedikit merica.',
      'Masak hingga sayur matang lalu sajikan dengan nasi hangat.',
    ],
    ['masak_sendiri', 'rice_cooker', 'protein_tinggi', 'pakai_sayur'],
    false,
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220314',
    'Nasi Warteg: Sayur Sop + Tahu Bacem + Telur Rebus',
    'malam',
    8000,
    640,
    21,
    78,
    17,
    [
      { name: 'Nasi putih hangat', amount: '1 porsi', estimatedPriceIdr: 2500 },
      { name: 'Sayur sop wortel kol', amount: '1 mangkok', estimatedPriceIdr: 2000 },
      { name: 'Tahu bacem & telur rebus', amount: '1 paket', estimatedPriceIdr: 3500 },
    ],
    [
      'Pesan kuah sayur sop hangat tanpa tambahan sambal.',
      'Padukan tahu bacem dan telur rebus untuk protein malam yang ringan di lambung.',
    ],
    ['beli_jadi', 'pakai_sayur', 'pakai_telur', 'hemat'],
    false,
    true,
  ),
];

export const SAMPLE_PLACES: Place[] = [
  {
    id: '33333333-3333-4333-8333-333333330001',
    cityId: LOCAL_INDRAMAYU_ID,
    name: 'Pasar Baru Indramayu',
    type: 'pasar',
    address: 'Jl. Jend. Sudirman, Lemahmekar, Kab. Indramayu',
    lat: -6.3276,
    lng: 108.3249,
    priceRange: 'Beras Rp13.500–Rp15.000/kg · Ikan segar',
    submittedBy: null,
    status: 'approved',
  },
  {
    id: '33333333-3333-4333-8333-333333330002',
    cityId: LOCAL_INDRAMAYU_ID,
    name: 'Pasar Pagi Lohbener',
    type: 'pasar',
    address: 'Jl. Raya Lohbener, Kec. Lohbener, Indramayu',
    lat: -6.4041,
    lng: 108.2768,
    priceRange: 'Sayur Rp3.000/ikat · Tempe Rp5.000/papan',
    submittedBy: null,
    status: 'approved',
  },
  {
    id: '33333333-3333-4333-8333-333333330003',
    cityId: LOCAL_INDRAMAYU_ID,
    name: 'Pasar Daerah Jatibarang',
    type: 'pasar',
    address: 'Jl. Mayor Dasuki, Kec. Jatibarang, Indramayu',
    lat: -6.4737,
    lng: 108.3133,
    priceRange: 'Ayam Rp36.000/kg · Lele Rp26.000/kg',
    submittedBy: null,
    status: 'approved',
  },
  {
    id: '33333333-3333-4333-8333-333333330004',
    cityId: LOCAL_INDRAMAYU_ID,
    name: 'Pasar Baru Karangampel',
    type: 'pasar',
    address: 'Jl. Raya Karangampel, Kab. Indramayu',
    lat: -6.4622,
    lng: 108.452,
    priceRange: 'Tongkol Rp30.000/kg · Bumbu dapur',
    submittedBy: null,
    status: 'approved',
  },
  {
    id: '33333333-3333-4333-8333-333333330005',
    cityId: LOCAL_INDRAMAYU_ID,
    name: 'Warteg Bu Tini — Gang Mangga',
    type: 'warung',
    address: 'Area Lohbener dekat Kost Mahasiswa, Indramayu',
    lat: -6.4084,
    lng: 108.2815,
    priceRange: 'Rp8.000–Rp12.000/porsi',
    submittedBy: null,
    status: 'approved',
  },
  {
    id: '33333333-3333-4333-8333-333333330006',
    cityId: LOCAL_INDRAMAYU_ID,
    name: 'Warung Sarapan & Pecel POLINDRA',
    type: 'warung',
    address: 'Jl. Raya Lohbener Lama No. 8, Indramayu',
    lat: -6.4092,
    lng: 108.2842,
    priceRange: 'Rp6.000–Rp9.000/porsi',
    submittedBy: null,
    status: 'approved',
  },
  {
    id: '33333333-3333-4333-8333-333333330009',
    cityId: LOCAL_INDRAMAYU_ID,
    name: 'Soto Ayam & Pepes Mang Dedi',
    type: 'warung',
    address: 'Jl. Raya Celeng, Kec. Lohbener, Indramayu',
    lat: -6.4058,
    lng: 108.2801,
    priceRange: 'Rp9.000–Rp12.000/porsi',
    submittedBy: null,
    status: 'approved',
  },
  {
    id: '33333333-3333-4333-8333-333333330010',
    cityId: LOCAL_BANDUNG_ID,
    name: 'Warteg Bahari Dipatiukur',
    type: 'warung',
    address: 'Jl. Dipatiukur No. 42, Coblong, Bandung',
    lat: -6.8935,
    lng: 107.6169,
    priceRange: 'Rp10.000–Rp15.000/porsi',
    submittedBy: null,
    status: 'approved',
  },
  {
    id: '33333333-3333-4333-8333-333333330011',
    cityId: LOCAL_JAKARTA_ID,
    name: 'Warteg Kharisma Sekitar Kampus Depok/Jaksel',
    type: 'warung',
    address: 'Jl. Margonda Raya Gang Kober, Jakarta/Depok',
    lat: -6.3646,
    lng: 106.8333,
    priceRange: 'Rp12.000–Rp18.000/porsi',
    submittedBy: null,
    status: 'approved',
  },
  {
    id: '33333333-3333-4333-8333-333333330012',
    cityId: LOCAL_JOGJA_ID,
    name: 'Burjo & Warmindo Pogung Baru',
    type: 'warung',
    address: 'Jl. Kaliurang KM 5, Pogung, Sleman, Yogyakarta',
    lat: -7.7595,
    lng: 110.3765,
    priceRange: 'Rp7.000–Rp11.000/porsi',
    submittedBy: null,
    status: 'approved',
  },
  {
    id: '33333333-3333-4333-8333-333333330013',
    cityId: LOCAL_CIREBON_ID,
    name: 'Warung Nasi Lengko & Sayur Bening Kesambi',
    type: 'warung',
    address: 'Jl. Kesambi Raya No. 19, Kota Cirebon',
    lat: -6.7249,
    lng: 108.5546,
    priceRange: 'Rp8.000–Rp12.000/porsi',
    submittedBy: null,
    status: 'approved',
  },
  {
    id: '33333333-3333-4333-8333-333333330014',
    cityId: LOCAL_SEMARANG_ID,
    name: 'Warteg Tembalang Jaya',
    type: 'warung',
    address: 'Jl. Banjarsari Selatan, Tembalang, Semarang',
    lat: -7.0569,
    lng: 110.4362,
    priceRange: 'Rp9.000–Rp13.000/porsi',
    submittedBy: null,
    status: 'approved',
  },
  {
    id: '33333333-3333-4333-8333-333333330007',
    cityId: LOCAL_INDRAMAYU_ID,
    name: 'Katering Kost Dapur Ibu (Usulan)',
    type: 'toko',
    address: 'Perumahan Celeng, Lohbener, Indramayu',
    lat: null,
    lng: null,
    priceRange: 'Rp10.000–Rp14.000/porsi',
    submittedBy: LOCAL_DEMO_USER_ID,
    status: 'pending',
  },
  {
    id: '33333333-3333-4333-8333-333333330008',
    cityId: LOCAL_INDRAMAYU_ID,
    name: 'Nasi Lengko Mang Ujang (Usulan)',
    type: 'warung',
    address: 'Depan Gang Kelapa, Indramayu',
    lat: null,
    lng: null,
    priceRange: 'Rp7.000–Rp10.000/porsi',
    submittedBy: LOCAL_DEMO_USER_ID,
    status: 'pending',
  },
];

function readJSON<T>(key: string, fallback: T, useSession = false): T {
  try {
    const raw = safeStorageGet(key, useSession ? 'session' : 'local');
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T, useSession = false): void {
  try {
    safeStorageSet(key, JSON.stringify(value), useSession ? 'session' : 'local');
  } catch {
    // Abaikan kuota storage penuh
  }
}

function getAccounts(): StoredAccount[] {
  const stored = readJSON<StoredAccount[]>(STORAGE_KEYS.accounts, []);
  const byEmail = new Map<string, StoredAccount>();
  for (const acc of DEFAULT_ACCOUNTS) {
    byEmail.set(acc.email.toLowerCase(), acc);
  }
  for (const acc of stored) {
    byEmail.set(acc.email.toLowerCase(), acc);
  }
  return Array.from(byEmail.values());
}

export function getLocalUser(): LocalAuthUser | null {
  const persistent = readJSON<LocalAuthUser | null>(STORAGE_KEYS.user, null, false);
  if (persistent) return persistent;
  return readJSON<LocalAuthUser | null>(STORAGE_KEYS.user, null, true);
}

export function setLocalUser(user: LocalAuthUser | null, rememberMe = true): void {
  safeStorageRemove(STORAGE_KEYS.user, 'local');
  safeStorageRemove(STORAGE_KEYS.user, 'session');
  if (!user) return;
  writeJSON(STORAGE_KEYS.user, user, !rememberMe);
}

export function authenticateLocalAccount(
  email: string,
  password: string,
  rememberMe = true,
): { user: LocalAuthUser | null; error: string | null } {
  const cleanEmail = email.trim().toLowerCase();
  const accounts = getAccounts();
  const match = accounts.find((acc) => acc.email.toLowerCase() === cleanEmail);

  if (!match) {
    return {
      user: null,
      error: 'Email belum terdaftar. Silakan buat akun baru di tab Daftar.',
    };
  }
  if (match.password !== password) {
    return {
      user: null,
      error: 'Kata sandi belum cocok. Periksa kembali ketikanmu.',
    };
  }

  const sessionUser: LocalAuthUser = {
    id: match.id,
    email: match.email,
    displayName: match.displayName,
    role: match.role,
  };
  setLocalUser(sessionUser, rememberMe);

  if (match.id === LOCAL_DEMO_USER_ID && !getLocalProfile(LOCAL_DEMO_USER_ID)) {
    ensureDemoJudgeDataSeeded();
  }

  return { user: sessionUser, error: null };
}

export function registerLocalAccount(
  email: string,
  password: string,
  displayName?: string,
): { user: LocalAuthUser | null; error: string | null } {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { user: null, error: 'Masukkan alamat email yang valid.' };
  }
  if (password.length < 6) {
    return { user: null, error: 'Kata sandi minimal 6 karakter.' };
  }

  const accounts = getAccounts();
  if (accounts.some((acc) => acc.email.toLowerCase() === cleanEmail)) {
    return { user: null, error: 'Email ini sudah terdaftar. Silakan masuk saja.' };
  }

  const newAccount: StoredAccount = {
    id: `local-${Date.now()}`,
    email: cleanEmail,
    password,
    displayName: displayName?.trim() || cleanEmail.split('@')[0] || 'Anak Kost',
    role: 'user',
  };

  const customOnly = readJSON<StoredAccount[]>(STORAGE_KEYS.accounts, []);
  writeJSON(STORAGE_KEYS.accounts, [...customOnly, newAccount]);

  const sessionUser: LocalAuthUser = {
    id: newAccount.id,
    email: newAccount.email,
    displayName: newAccount.displayName,
    role: newAccount.role,
  };
  setLocalUser(sessionUser, true);
  return { user: sessionUser, error: null };
}

export function getLocalProfile(userId: string): UserProfile | null {
  const all = readJSON<Record<string, UserProfile>>(STORAGE_KEYS.profiles, {});
  return all[userId] ?? null;
}

export function saveLocalProfile(
  userId: string,
  input: Omit<UserProfile, 'id' | 'updatedAt'>,
): UserProfile {
  const all = readJSON<Record<string, UserProfile>>(STORAGE_KEYS.profiles, {});
  const existingRole = all[userId]?.role;
  const activeUser = getLocalUser();
  const safeRole: UserRole = existingRole ?? (activeUser?.id === userId ? activeUser.role : 'user');

  const next: UserProfile = {
    id: userId,
    ...input,
    role: safeRole,
    updatedAt: new Date().toISOString(),
  };
  all[userId] = next;
  writeJSON(STORAGE_KEYS.profiles, all);
  return next;
}

export function getLocalLogs(userId: string, startDate: string, endDate: string): MealLog[] {
  const all = readJSON<MealLog[]>(STORAGE_KEYS.logs, []);
  return all
    .filter((log) => log.userId === userId && log.logDate >= startDate && log.logDate <= endDate)
    .sort((a, b) => b.logDate.localeCompare(a.logDate));
}

export function upsertLocalLog(
  userId: string,
  input: {
    logDate: string;
    mealType: MealType;
    menuId: string | null;
    priceIdr: number;
    kcal: number;
  },
): MealLog {
  const all = readJSON<MealLog[]>(STORAGE_KEYS.logs, []);
  const existingIdx = all.findIndex(
    (log) =>
      log.userId === userId && log.logDate === input.logDate && log.mealType === input.mealType,
  );

  const record: MealLog = {
    id:
      existingIdx >= 0 && all[existingIdx]
        ? all[existingIdx].id
        : `local-log-${input.logDate}-${input.mealType}`,
    userId,
    logDate: input.logDate,
    mealType: input.mealType,
    menuId: input.menuId,
    priceIdr: Math.round(input.priceIdr),
    kcal: Math.round(input.kcal),
    createdAt: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    all[existingIdx] = record;
  } else {
    all.push(record);
  }
  writeJSON(STORAGE_KEYS.logs, all);
  return record;
}

export function deleteLocalLog(userId: string, logId: string): void {
  const all = readJSON<MealLog[]>(STORAGE_KEYS.logs, []);
  writeJSON(
    STORAGE_KEYS.logs,
    all.filter((log) => !(log.userId === userId && log.id === logId)),
  );
}

// ==================== PLACES (WITH ADMIN MODERATION) ====================
function getAllLocalPlacesInternal(): Place[] {
  const stored = readJSON<Place[] | null>(STORAGE_KEYS.places, null);
  if (stored && stored.length > 0) {
    return stored;
  }
  return [...SAMPLE_PLACES];
}

export function getLocalAllPlaces(): Place[] {
  return getAllLocalPlacesInternal();
}

export function getLocalApprovedPlaces(cityId?: string): Place[] {
  const approved = getAllLocalPlacesInternal().filter((p) => p.status === 'approved');
  return cityId ? approved.filter((p) => p.cityId === cityId) : approved;
}

function emitPlacesUpdated(): void {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent('ngekossehat:places-updated'));
  }
}

export function addLocalPlace(
  userId: string | null,
  input: {
    cityId: string;
    name: string;
    type: PlaceType;
    address: string;
    priceRange: string;
    lat?: number | null;
    lng?: number | null;
    status?: PlaceStatus;
  },
): Place {
  const list = getAllLocalPlacesInternal();
  const entry: Place = {
    id: `local-place-${Date.now()}`,
    cityId: input.cityId,
    name: input.name.trim(),
    type: input.type,
    address: input.address.trim(),
    lat: input.lat ?? null,
    lng: input.lng ?? null,
    priceRange: input.priceRange.trim(),
    submittedBy: userId,
    status: input.status ?? 'pending',
  };
  writeJSON(STORAGE_KEYS.places, [...list, entry]);
  emitPlacesUpdated();
  return entry;
}

export function addLocalPendingPlace(
  userId: string,
  input: {
    cityId: string;
    name: string;
    type: PlaceType;
    address: string;
    priceRange: string;
    lat?: number | null;
    lng?: number | null;
  },
): Place {
  return addLocalPlace(userId, { ...input, status: 'pending' });
}

export function updateLocalPlaceStatus(placeId: string, status: PlaceStatus): Place | null {
  const list = getAllLocalPlacesInternal();
  const idx = list.findIndex((p) => p.id === placeId);
  if (idx < 0 || !list[idx]) return null;
  const updated: Place = { ...list[idx], status };
  list[idx] = updated;
  writeJSON(STORAGE_KEYS.places, list);
  emitPlacesUpdated();
  return updated;
}

export function deleteLocalPlace(placeId: string): void {
  const list = getAllLocalPlacesInternal().filter((p) => p.id !== placeId);
  writeJSON(STORAGE_KEYS.places, list);
  emitPlacesUpdated();
}

// ==================== FOOD PRICES (KAB. INDRAMAYU) & PRICE CALIBRATION ====================
export const SAMPLE_PRICE_REPORTS: FoodPriceReport[] = [
  {
    id: 'rep-seed-cabai-2026',
    foodPriceId: '44444444-4444-4444-8444-444444440018',
    commodity: 'Cabai Merah / Rawit',
    unit: 'kg',
    oldPriceIdr: 36000,
    reportedPriceIdr: 42000,
    marketSource: 'Pasar Baru Indramayu',
    reporterName: 'Nadia (Mahasiswa Polindra)',
    note: 'Harga cabai rawit naik habis hujan seminggu di lapak pagi',
    status: 'pending',
    createdAt: '2026-12-22T08:15:00.000Z',
  },
];

export function getLocalFoodPrices(cityId?: string): FoodPriceItem[] {
  const stored = readJSON<FoodPriceItem[] | null>(STORAGE_KEYS.foodPrices, null);
  const list = stored && stored.length > 0 ? stored : [...SAMPLE_FOOD_PRICES];
  return cityId ? list.filter((item) => item.cityId === cityId) : list;
}

export function upsertLocalFoodPriceWithCalibration(
  input: Omit<FoodPriceItem, 'id' | 'updatedAt'> & { id?: string },
): { item: FoodPriceItem; affectedMenuCount: number } {
  const list = [...getLocalFoodPrices()];
  const existingIdx = input.id ? list.findIndex((i) => i.id === input.id) : -1;
  const oldCommodity = existingIdx >= 0 ? list[existingIdx] : undefined;
  const item: FoodPriceItem = {
    id: input.id ?? `fp-${Date.now()}`,
    cityId: input.cityId,
    commodity: input.commodity.trim(),
    category: input.category,
    unit: input.unit.trim(),
    priceIdr: Math.round(input.priceIdr),
    portionAmount: input.portionAmount.trim(),
    portionPriceIdr: Math.round(input.portionPriceIdr),
    marketSource: input.marketSource.trim(),
    referenceNote: input.referenceNote.trim(),
    updatedAt: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    list[existingIdx] = item;
  } else {
    list.unshift(item);
  }
  writeJSON(STORAGE_KEYS.foodPrices, list);

  let affectedMenuCount = 0;
  if (oldCommodity && oldCommodity.priceIdr !== item.priceIdr) {
    const calibration = applyCommodityPriceChangeToMenus({
      menus: getLocalMenus(),
      oldCommodity,
      newCommodity: item,
    });
    if (calibration.affectedMenuCount > 0) {
      writeJSON(STORAGE_KEYS.menus, calibration.updatedMenus);
      affectedMenuCount = calibration.affectedMenuCount;
    }
  }

  emitPlacesUpdated();
  return { item, affectedMenuCount };
}

export function upsertLocalFoodPrice(
  input: Omit<FoodPriceItem, 'id' | 'updatedAt'> & { id?: string },
): FoodPriceItem {
  return upsertLocalFoodPriceWithCalibration(input).item;
}

export function deleteLocalFoodPrice(itemId: string): void {
  const list = getLocalFoodPrices().filter((i) => i.id !== itemId);
  writeJSON(STORAGE_KEYS.foodPrices, list);
}

export function getLocalPriceReports(status?: PriceReportStatus): FoodPriceReport[] {
  const stored = readJSON<FoodPriceReport[] | null>(STORAGE_KEYS.priceReports, null);
  const list = stored !== null ? stored : [...SAMPLE_PRICE_REPORTS];
  return status ? list.filter((r) => r.status === status) : list;
}

export function addLocalPriceReport(input: {
  foodPriceId: string;
  reportedPriceIdr: number;
  marketSource: string;
  reporterName: string;
  note: string;
}): FoodPriceReport | null {
  const commodity = getLocalFoodPrices().find((f) => f.id === input.foodPriceId);
  if (!commodity || !Number.isFinite(input.reportedPriceIdr) || input.reportedPriceIdr <= 0) {
    return null;
  }
  const report: FoodPriceReport = {
    id: `rep-${Date.now()}`,
    foodPriceId: commodity.id,
    commodity: commodity.commodity,
    unit: commodity.unit,
    oldPriceIdr: commodity.priceIdr,
    reportedPriceIdr: Math.round(input.reportedPriceIdr),
    marketSource: input.marketSource.trim() || commodity.marketSource,
    reporterName: input.reporterName.trim() || 'Mahasiswa',
    note: input.note.trim() || 'Laporan pantauan harga pasar lokal',
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  const current = getLocalPriceReports();
  writeJSON(STORAGE_KEYS.priceReports, [report, ...current]);
  emitPlacesUpdated();
  return report;
}

export function moderateLocalPriceReport(
  reportId: string,
  decision: 'approved' | 'rejected',
): { report: FoodPriceReport; affectedMenuCount: number } | null {
  const list = [...getLocalPriceReports()];
  const idx = list.findIndex((r) => r.id === reportId);
  if (idx < 0 || !list[idx]) {
    return null;
  }

  const target = list[idx];
  let affectedMenuCount = 0;

  if (decision === 'approved') {
    const commodity = getLocalFoodPrices().find((f) => f.id === target.foodPriceId);
    if (commodity) {
      const nextPortionPriceIdr = calculateSuggestedPortionPrice({
        oldMarketPriceIdr: commodity.priceIdr,
        oldPortionPriceIdr: commodity.portionPriceIdr,
        newMarketPriceIdr: target.reportedPriceIdr,
      });
      const result = upsertLocalFoodPriceWithCalibration({
        id: commodity.id,
        cityId: commodity.cityId,
        commodity: commodity.commodity,
        category: commodity.category,
        unit: commodity.unit,
        priceIdr: target.reportedPriceIdr,
        portionAmount: commodity.portionAmount,
        portionPriceIdr: nextPortionPriceIdr,
        marketSource: target.marketSource,
        referenceNote: `Terverifikasi dari laporan ${target.reporterName}: ${target.note}`,
      });
      affectedMenuCount = result.affectedMenuCount;
    }
  }

  const updated: FoodPriceReport = { ...target, status: decision };
  list[idx] = updated;
  writeJSON(STORAGE_KEYS.priceReports, list);
  emitPlacesUpdated();
  return { report: updated, affectedMenuCount };
}

// ==================== MENUS (WITH ADMIN CRUD & VERIFICATION) ====================
export function getLocalMenus(cityId?: string): MenuItem[] {
  const stored = readJSON<MenuItem[] | null>(STORAGE_KEYS.menus, null);
  const list = stored && stored.length > 0 ? stored : [...SAMPLE_MENUS];
  return cityId ? list.filter((m) => m.cityId === cityId) : list;
}

export function upsertLocalMenu(input: Omit<MenuItem, 'id'> & { id?: string }): MenuItem {
  const list = [...getLocalMenus()];
  const existingIdx = input.id ? list.findIndex((m) => m.id === input.id) : -1;
  const item: MenuItem = {
    ...input,
    id: input.id ?? `menu-${Date.now()}`,
    name: input.name.trim(),
    priceIdr: Math.round(input.priceIdr),
    kcal: Math.round(input.kcal),
  };

  if (existingIdx >= 0) {
    list[existingIdx] = item;
  } else {
    list.unshift(item);
  }
  writeJSON(STORAGE_KEYS.menus, list);
  return item;
}

export function toggleLocalMenuVerified(menuId: string, verified: boolean): MenuItem | null {
  const list = [...getLocalMenus()];
  const idx = list.findIndex((m) => m.id === menuId);
  if (idx < 0 || !list[idx]) return null;
  const updated: MenuItem = {
    ...list[idx],
    verified,
    source: verified ? 'verifikasi_admin_indramayu_2026' : 'sample',
  };
  list[idx] = updated;
  writeJSON(STORAGE_KEYS.menus, list);
  return updated;
}

export function deleteLocalMenu(menuId: string): void {
  const list = getLocalMenus().filter((m) => m.id !== menuId);
  writeJSON(STORAGE_KEYS.menus, list);
}

export function getFoodCategoryLabel(cat: FoodCommodityCategory): string {
  const map: Record<FoodCommodityCategory, string> = {
    pokok: 'Bahan pokok',
    protein: 'Protein',
    sayur: 'Sayur',
    bumbu: 'Bumbu & minyak',
  };
  return map[cat];
}

// ==================== DEMO SEED & RESET ====================
function ensureDemoJudgeDataSeeded(): void {
  saveLocalProfile(LOCAL_DEMO_USER_ID, {
    displayName: 'Raka Pratama',
    role: 'user',
    sex: 'pria',
    age: 19,
    heightCm: 165,
    weightKg: 58,
    activityLevel: 'ringan',
    goal: 'jaga',
    monthlyBudgetIdr: 750_000,
    cityId: LOCAL_INDRAMAYU_ID,
  });

  const existing = readJSON<MealLog[]>(STORAGE_KEYS.logs, []).filter(
    (log) => log.userId !== LOCAL_DEMO_USER_ID,
  );

  const byMeal = {
    sarapan: SAMPLE_MENUS.filter((m) => m.mealType === 'sarapan' && !m.isInstantNoodle),
    siang: SAMPLE_MENUS.filter((m) => m.mealType === 'siang' && !m.isInstantNoodle),
    malam: SAMPLE_MENUS.filter((m) => m.mealType === 'malam' && !m.isInstantNoodle),
  };

  const today = new Date();
  const seededLogs: MealLog[] = [];

  for (let offset = 6; offset >= 1; offset -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const dateStr = toLocalISODate(d);

    for (const slot of ['sarapan', 'siang', 'malam'] as const) {
      const pool = byMeal[slot];
      const menu = pool[offset % pool.length];
      if (!menu) continue;
      seededLogs.push({
        id: `demo-${dateStr}-${slot}`,
        userId: LOCAL_DEMO_USER_ID,
        logDate: dateStr,
        mealType: slot,
        menuId: menu.id,
        priceIdr: menu.priceIdr,
        kcal: menu.kcal,
        createdAt: d.toISOString(),
      });
    }
  }

  const todayStr = toLocalISODate(today);
  const todayBreakfast = SAMPLE_MENUS.find((m) => m.id === '22222222-2222-4222-8222-222222220102');
  const todayLunch = SAMPLE_MENUS.find((m) => m.id === '22222222-2222-4222-8222-222222220201');
  if (todayBreakfast) {
    seededLogs.push({
      id: `demo-${todayStr}-sarapan`,
      userId: LOCAL_DEMO_USER_ID,
      logDate: todayStr,
      mealType: 'sarapan',
      menuId: todayBreakfast.id,
      priceIdr: todayBreakfast.priceIdr,
      kcal: todayBreakfast.kcal,
      createdAt: today.toISOString(),
    });
  }
  if (todayLunch) {
    seededLogs.push({
      id: `demo-${todayStr}-siang`,
      userId: LOCAL_DEMO_USER_ID,
      logDate: todayStr,
      mealType: 'siang',
      menuId: todayLunch.id,
      priceIdr: todayLunch.priceIdr,
      kcal: todayLunch.kcal,
      createdAt: today.toISOString(),
    });
  }

  writeJSON(STORAGE_KEYS.logs, [...existing, ...seededLogs]);
}

export function seedLocalDemoJudgeSession(): LocalAuthUser {
  const demoUser: LocalAuthUser = {
    id: LOCAL_DEMO_USER_ID,
    email: LOCAL_DEMO_EMAIL,
    displayName: 'Raka Pratama',
    role: 'user',
  };
  setLocalUser(demoUser, true);
  ensureDemoJudgeDataSeeded();
  return demoUser;
}

export function seedLocalAdminSession(): LocalAuthUser {
  const adminUser: LocalAuthUser = {
    id: LOCAL_ADMIN_USER_ID,
    email: LOCAL_ADMIN_EMAIL,
    displayName: 'Admin Verifikator',
    role: 'admin',
  };
  setLocalUser(adminUser, true);
  return adminUser;
}

export function resetLocalDemoWorkspace(): void {
  safeStorageRemove(STORAGE_KEYS.places, 'local');
  safeStorageRemove(STORAGE_KEYS.foodPrices, 'local');
  safeStorageRemove(STORAGE_KEYS.menus, 'local');
  safeStorageRemove(STORAGE_KEYS.priceReports, 'local');
  safeStorageRemove(STORAGE_KEYS.logs, 'local');
  safeStorageRemove(STORAGE_KEYS.profiles, 'local');
  seedLocalDemoJudgeSession();
  seedLocalAdminSession();
  emitPlacesUpdated();
}
