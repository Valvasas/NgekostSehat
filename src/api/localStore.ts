import { toLocalISODate } from '../lib/format';
import type {
  City,
  MealLog,
  MealType,
  MenuItem,
  Place,
  PlaceType,
  UserProfile,
} from '../types/domain';

/**
 * Penyimpanan lokal (`localStorage`) sebagai fallback otomatis ketika Supabase (.env) belum diisi.
 * Seluruh katalog 3 kota, 33 menu contoh (`verified = false`, `source = 'sample'`),
 * dan lokasi awal disamakan dengan `supabase/seed.sql` agar alur MVP tetap berjalan mulus.
 */

export interface LocalAuthUser {
  id: string;
  email: string;
  displayName?: string;
}

const STORAGE_KEYS = {
  user: 'ngekossehat:local:user:v1',
  profiles: 'ngekossehat:local:profiles:v1',
  logs: 'ngekossehat:local:logs:v1',
  places: 'ngekossehat:local:places:v1',
} as const;

export const LOCAL_INDRAMAYU_ID = '11111111-1111-4111-8111-111111111101';
export const LOCAL_DEMO_USER_ID = 'dddddddd-dddd-4ddd-8ddd-dddddddddd01';
export const LOCAL_DEMO_EMAIL = 'juri.demo@ngekossehat.local';

export const SAMPLE_CITIES: City[] = [
  {
    id: '11111111-1111-4111-8111-111111111102',
    name: 'Bandung',
    province: 'Jawa Barat',
    priceIndex: 1.1,
  },
  { id: LOCAL_INDRAMAYU_ID, name: 'Indramayu', province: 'Jawa Barat', priceIndex: 1.0 },
  {
    id: '11111111-1111-4111-8111-111111111103',
    name: 'Jakarta',
    province: 'DKI Jakarta',
    priceIndex: 1.3,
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
    verified: false,
    source: 'sample',
  };
}

export const SAMPLE_MENUS: MenuItem[] = [
  // ==================== SARAPAN (11 menu) ====================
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
      { name: 'Pisang lokal', amount: '1 buah', estimatedPriceIdr: 1200 },
      { name: 'Telur ayam rebus', amount: '1 butir', estimatedPriceIdr: 1800 },
    ],
    [
      'Seduh oat dengan air panas 3 menit.',
      'Rebus telur 8 menit lalu kupas.',
      'Iris pisang di atas oat hangat, sajikan.',
    ],
    ['masak_sendiri', 'pakai_telur', 'hemat'],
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
      { name: 'Beras', amount: '100 g', estimatedPriceIdr: 1400 },
      { name: 'Telur ayam', amount: '1 butir', estimatedPriceIdr: 2200 },
      { name: 'Kangkung', amount: '1/2 ikat', estimatedPriceIdr: 1500 },
      { name: 'Bawang, cabai & minyak', amount: 'secukupnya', estimatedPriceIdr: 900 },
    ],
    [
      'Masak beras di rice cooker sambil menyiapkan bahan.',
      'Kocok telur dengan irisan bawang dan sejumput garam.',
      'Dadar telur di wajan lalu sisihkan.',
      'Tumis bawang dan kangkung 2 menit sampai layu.',
      'Sajikan nasi hangat, telur dadar, dan tumis kangkung.',
    ],
    ['masak_sendiri', 'pakai_telur', 'pakai_sayur'],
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
      { name: 'Beras', amount: '100 g', estimatedPriceIdr: 1400 },
      { name: 'Tahu putih', amount: '2 potong', estimatedPriceIdr: 1600 },
      { name: 'Kecap & cabai rawit', amount: 'secukupnya', estimatedPriceIdr: 500 },
    ],
    [
      'Kukus tahu di atas nasi rice cooker yang hampir matang.',
      'Iris cabai rawit lalu campur kecap manis.',
      'Sajikan bersama nasi hangat.',
    ],
    ['masak_sendiri', 'hemat'],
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
      { name: 'Roti tawar gandum', amount: '2 lembar', estimatedPriceIdr: 3200 },
      { name: 'Telur ayam', amount: '1 butir', estimatedPriceIdr: 2200 },
      { name: 'Tomat segar', amount: '1 buah', estimatedPriceIdr: 1100 },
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
      { name: 'Telur ayam', amount: '1 butir', estimatedPriceIdr: 2200 },
      { name: 'Bumbu bawang & kecap', amount: '1 porsi', estimatedPriceIdr: 1800 },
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
      { name: 'Beras', amount: '100 g', estimatedPriceIdr: 1400 },
      { name: 'Tempe', amount: '3 potong', estimatedPriceIdr: 2000 },
      { name: 'Tomat & cabai', amount: '1 porsi', estimatedPriceIdr: 1100 },
    ],
    [
      'Masak nasi di rice cooker.',
      'Goreng tempe berbalut garam ketumbar.',
      'Sajikan dengan sambal tomat segar.',
    ],
    ['masak_sendiri', 'hemat'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220111',
    'Mi Instan Rebus + Telur + Sawi Hijau',
    'sarapan',
    6000,
    510,
    15,
    62,
    19,
    [
      { name: 'Mi instan kuah', amount: '1 bungkus', estimatedPriceIdr: 3000 },
      { name: 'Telur ayam', amount: '1 butir', estimatedPriceIdr: 2200 },
      { name: 'Sawi hijau', amount: '3 lembar', estimatedPriceIdr: 800 },
    ],
    [
      'Didihkan air lalu masukkan telur agar matang sempurna.',
      'Masukkan mi dan potongan sawi hijau.',
      'Masak 3 menit, tuang bumbu secukupnya.',
    ],
    ['masak_sendiri', 'pakai_telur', 'pakai_sayur'],
    true,
  ),

  // ==================== MAKAN SIANG (11 menu) ====================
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
    9000,
    710,
    27,
    88,
    19,
    [
      { name: 'Beras', amount: '130 g', estimatedPriceIdr: 1800 },
      { name: 'Dada ayam filet', amount: '80 g', estimatedPriceIdr: 4500 },
      { name: 'Buncis', amount: '75 g', estimatedPriceIdr: 1700 },
      { name: 'Bawang & saus tiram', amount: 'secukupnya', estimatedPriceIdr: 1000 },
    ],
    [
      'Masak nasi terlebih dahulu.',
      'Tumis bawang putih hingga harum.',
      'Masukkan potongan dada ayam sampai berubah warna.',
      'Masukkan buncis dan saus tiram, aduk 3 menit.',
      'Sajikan hangat bersama nasi.',
    ],
    ['masak_sendiri', 'protein_tinggi', 'pakai_sayur'],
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
    7000,
    730,
    22,
    95,
    22,
    [
      { name: 'Beras', amount: '130 g', estimatedPriceIdr: 1800 },
      { name: 'Tempe', amount: '1/2 papan', estimatedPriceIdr: 2000 },
      { name: 'Telur ayam', amount: '1 butir', estimatedPriceIdr: 2200 },
      { name: 'Kecap, cabai, bawang', amount: 'secukupnya', estimatedPriceIdr: 1000 },
    ],
    [
      'Potong dadu tempe lalu tumis dengan bawang, cabai, dan kecap.',
      'Ceplok 1 butir telur di wajan yang sama.',
      'Sajikan bersama nasi hangat.',
    ],
    ['masak_sendiri', 'pakai_telur', 'hemat'],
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
    5500,
    590,
    19,
    92,
    12,
    [
      { name: 'Beras', amount: '130 g', estimatedPriceIdr: 1800 },
      { name: 'Tempe & tahu', amount: '1 porsi', estimatedPriceIdr: 2500 },
      { name: 'Bayam & jagung manis', amount: '1/2 ikat', estimatedPriceIdr: 1200 },
    ],
    [
      'Masak nasi di rice cooker.',
      'Rebus air dengan bawang merah, masukkan jagung dan bayam.',
      'Kukus tahu tempe di saringan rice cooker.',
    ],
    ['masak_sendiri', 'pakai_sayur', 'hemat'],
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

  // ==================== MAKAN MALAM (11 menu) ====================
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220301',
    'Nasi + Tahu Tempe Bacem + Sayur Bayam',
    'malam',
    8500,
    680,
    24,
    94,
    19,
    [
      { name: 'Beras', amount: '120 g', estimatedPriceIdr: 1700 },
      { name: 'Tahu & tempe', amount: '4 potong', estimatedPriceIdr: 3500 },
      { name: 'Bayam segar', amount: '1 ikat kecil', estimatedPriceIdr: 2000 },
      { name: 'Gula merah & ketumbar', amount: 'secukupnya', estimatedPriceIdr: 1300 },
    ],
    [
      'Rebus tahu dan tempe dengan gula merah, bawang putih, dan ketumbar.',
      'Rebus bayam bening selama 3 menit dengan bawang merah.',
      'Tiriskan dan panggang sebentar tahu tempe di wajan.',
      'Sajikan hangat bersama nasi.',
    ],
    ['masak_sendiri', 'pakai_sayur', 'protein_tinggi'],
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
      { name: 'Beras', amount: '120 g', estimatedPriceIdr: 1700 },
      { name: 'Telur ayam', amount: '1 butir', estimatedPriceIdr: 2200 },
      { name: 'Tauge & tahu putih', amount: '1 porsi', estimatedPriceIdr: 1800 },
      { name: 'Bawang & saus tiram', amount: 'secukupnya', estimatedPriceIdr: 800 },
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
    10000,
    710,
    29,
    86,
    22,
    [
      { name: 'Nasi putih', amount: '1 porsi', estimatedPriceIdr: 3000 },
      { name: 'Ikan kembung', amount: '1 ekor', estimatedPriceIdr: 5000 },
      { name: 'Tumis labu siam', amount: '1 porsi', estimatedPriceIdr: 2000 },
    ],
    ['Pilih ikan kembung segar di warteg untuk asupan omega-3 murah.'],
    ['beli_jadi', 'protein_tinggi', 'pakai_sayur'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220305',
    'Nasi + Sup Telur Wortel Kentang (Rice Cooker)',
    'malam',
    7000,
    590,
    17.5,
    86,
    14,
    [
      { name: 'Beras', amount: '110 g', estimatedPriceIdr: 1600 },
      { name: 'Telur ayam', amount: '1 butir', estimatedPriceIdr: 2200 },
      { name: 'Wortel & kentang', amount: '100 g', estimatedPriceIdr: 2200 },
      { name: 'Daun bawang & merica', amount: 'secukupnya', estimatedPriceIdr: 1000 },
    ],
    [
      'Rebus potongan wortel dan kentang di panci/rice cooker sampai empuk.',
      'Tuang kocokan telur sambil diaduk perlahan.',
      'Bumbui garam, merica, dan daun bawang; sajikan dengan nasi.',
    ],
    ['masak_sendiri', 'pakai_telur', 'pakai_sayur'],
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
      { name: 'Beras', amount: '110 g', estimatedPriceIdr: 1600 },
      { name: 'Tahu putih & jamur tiram', amount: '1 porsi', estimatedPriceIdr: 4200 },
      { name: 'Bayam & kemangi', amount: '1 porsi', estimatedPriceIdr: 2200 },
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
      { name: 'Beras', amount: '110 g', estimatedPriceIdr: 1600 },
      { name: 'Telur ayam', amount: '1 butir', estimatedPriceIdr: 2200 },
      { name: 'Timun & kecap manis', amount: '1 porsi', estimatedPriceIdr: 1000 },
    ],
    [
      'Rebus telur 8 menit, belah dua lalu siram kecap dan irisan cabai.',
      'Sajikan dengan nasi dan irisan timun segar.',
    ],
    ['masak_sendiri', 'pakai_telur', 'hemat'],
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220310',
    'Mi Instan Goreng + Telur + Pakcoy',
    'malam',
    6200,
    560,
    15.5,
    66,
    21,
    [
      { name: 'Mi instan goreng', amount: '1 bungkus', estimatedPriceIdr: 3100 },
      { name: 'Telur ayam', amount: '1 butir', estimatedPriceIdr: 2200 },
      { name: 'Pakcoy', amount: '1 batang', estimatedPriceIdr: 900 },
    ],
    [
      'Rebus mi dan potongan pakcoy 3 menit lalu tiriskan.',
      'Ceplok/orak-arik telur di wajan.',
      'Aduk mi, sayuran, dan bumbu secukupnya.',
    ],
    ['masak_sendiri', 'pakai_telur', 'pakai_sayur'],
    true,
  ),
  makeSampleMenu(
    '22222222-2222-4222-8222-222222220311',
    'Mi Instan Rebus Polos (Tanpa Tambahan)',
    'malam',
    3500,
    380,
    7.5,
    54,
    14,
    [{ name: 'Mi instan kuah', amount: '1 bungkus', estimatedPriceIdr: 3500 }],
    [
      'Rebus mi hingga matang.',
      'Sajikan sebagai pilihan darurat saat kuota mingguan masih tersedia.',
    ],
    ['masak_sendiri', 'hemat'],
    true,
  ),
];

export const SAMPLE_PLACES: Place[] = [
  {
    id: '33333333-3333-4333-8333-333333330001',
    cityId: LOCAL_INDRAMAYU_ID,
    name: 'Warteg Contoh Gang Mangga (Ilustrasi)',
    type: 'warung',
    address: 'Area Lohbener, Indramayu (data contoh awal)',
    lat: -6.4084,
    lng: 108.2815,
    priceRange: 'Rp8.000–Rp12.000/porsi',
    submittedBy: null,
    status: 'approved',
  },
  {
    id: '33333333-3333-4333-8333-333333330002',
    cityId: LOCAL_INDRAMAYU_ID,
    name: 'Pasar Pagi Sekitar Lohbener (Contoh)',
    type: 'pasar',
    address: 'Jalan Raya Lohbener, Indramayu (data contoh awal)',
    lat: -6.4041,
    lng: 108.2768,
    priceRange: 'Bahan mentah Rp2.000–Rp15.000',
    submittedBy: null,
    status: 'approved',
  },
  {
    id: '33333333-3333-4333-8333-333333330003',
    cityId: LOCAL_INDRAMAYU_ID,
    name: 'Warung Sarapan Contoh Kampus',
    type: 'warung',
    address: 'Sekitar Jalan Raya Karanganyar, Indramayu (data contoh awal)',
    lat: -6.4092,
    lng: 108.2842,
    priceRange: 'Rp5.000–Rp8.000/porsi',
    submittedBy: null,
    status: 'approved',
  },
];

function readJSON<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan kuota storage penuh
  }
}

export function getLocalUser(): LocalAuthUser | null {
  return readJSON<LocalAuthUser | null>(STORAGE_KEYS.user, null);
}

export function setLocalUser(user: LocalAuthUser | null): void {
  if (!user) {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEYS.user);
    }
    return;
  }
  writeJSON(STORAGE_KEYS.user, user);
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
  const next: UserProfile = {
    id: userId,
    ...input,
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

export function getLocalApprovedPlaces(cityId?: string): Place[] {
  const custom = readJSON<Place[]>(STORAGE_KEYS.places, []);
  const merged = [...SAMPLE_PLACES, ...custom].filter((p) => p.status === 'approved');
  return cityId ? merged.filter((p) => p.cityId === cityId) : merged;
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
  const custom = readJSON<Place[]>(STORAGE_KEYS.places, []);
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
    status: 'pending',
  };
  custom.push(entry);
  writeJSON(STORAGE_KEYS.places, custom);
  return entry;
}

/**
 * Mengisi Akun Demo Juri lokal lengkap dengan profil Raka Pratama & riwayat makan 7 hari terakhir
 * agar juri dapat langsung menguji Beranda, Dashboard Chart.js, & Rapor 90 Piring dalam 1 klik.
 */
export function seedLocalDemoJudgeSession(): LocalAuthUser {
  const demoUser: LocalAuthUser = {
    id: LOCAL_DEMO_USER_ID,
    email: LOCAL_DEMO_EMAIL,
    displayName: 'Raka Pratama',
  };
  setLocalUser(demoUser);

  saveLocalProfile(LOCAL_DEMO_USER_ID, {
    displayName: 'Raka Pratama',
    sex: 'pria',
    age: 19,
    heightCm: 165,
    weightKg: 58,
    activityLevel: 'ringan',
    goal: 'jaga',
    monthlyBudgetIdr: 750_000,
    cityId: LOCAL_INDRAMAYU_ID,
  });

  // Hapus log lama milik demo user lalu isi 7 hari terakhir yang realistis (hari ini belum penuh)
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

  // Untuk hari ini: sarapan & makan siang sudah dicatat agar dashboard & bar progres langsung hidup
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
  return demoUser;
}
