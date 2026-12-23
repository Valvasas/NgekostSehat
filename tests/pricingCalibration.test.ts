import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyCommodityPriceChangeToMenus,
  calculateSuggestedPortionPrice,
  matchIngredientToCommodity,
  previewCommodityPriceImpact,
} from '../src/services/pricing';
import type { FoodPriceItem, MenuItem } from '../src/types/domain';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.get(key) ?? null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

const EGG_COMMODITY: FoodPriceItem = {
  id: 'fp-egg',
  cityId: 'indramayu',
  commodity: 'Telur Ayam Ras',
  category: 'protein',
  unit: 'kg (±16 btr)',
  priceIdr: 30000,
  portionAmount: '1 butir',
  portionPriceIdr: 1900,
  marketSource: 'Pasar Baru Indramayu',
  referenceNote: 'Pantauan uji',
};

const TEST_MENUS: MenuItem[] = [
  {
    id: 'm-egg',
    cityId: 'indramayu',
    name: 'Nasi Telur Dadar',
    mealType: 'sarapan',
    priceIdr: 6000,
    kcal: 480,
    proteinG: 16,
    carbsG: 62,
    fatG: 14,
    ingredients: [
      { name: 'Beras medium lokal', amount: '100 g', estimatedPriceIdr: 1350 },
      { name: 'Telur ayam ras', amount: '1 butir', estimatedPriceIdr: 2000 },
    ],
    steps: ['Dadar telur'],
    tags: ['masak_sendiri', 'pakai_telur'],
    isInstantNoodle: false,
    verified: true,
    source: 'sample',
  },
  {
    id: 'm-tofu',
    cityId: 'indramayu',
    name: 'Nasi Tahu Kukus',
    mealType: 'siang',
    priceIdr: 5000,
    kcal: 420,
    proteinG: 14,
    carbsG: 65,
    fatG: 10,
    ingredients: [{ name: 'Tahu putih lokal', amount: '2 potong', estimatedPriceIdr: 1200 }],
    steps: ['Kukus tahu'],
    tags: ['masak_sendiri'],
    isInstantNoodle: false,
    verified: true,
    source: 'sample',
  },
];

describe('services/pricing — Kalibrasi relasional harga bahan ke menu', () => {
  it('menghitung saran harga modal/porsi proporsional dan dibulatkan ke Rp50 terdekat', () => {
    const next = calculateSuggestedPortionPrice({
      oldMarketPriceIdr: 30000,
      oldPortionPriceIdr: 1900,
      newMarketPriceIdr: 36000,
    });
    expect(next).toBe(2300); // 1900 * 1.2 = 2280 -> 2300
  });

  it('mencocokkan bahan menu ke komoditas dan tidak salah menautkan soto/bubur ayam ke daging ayam mentah', () => {
    const chickenCommodity: FoodPriceItem = {
      ...EGG_COMMODITY,
      id: 'fp-chicken',
      commodity: 'Daging Ayam Ras Segar',
    };
    expect(matchIngredientToCommodity('Telur ayam ras', [EGG_COMMODITY])?.id).toBe('fp-egg');
    expect(matchIngredientToCommodity('Soto ayam kampung', [chickenCommodity])).toBeNull();
    expect(matchIngredientToCommodity('Daging ayam ras segar', [chickenCommodity])?.id).toBe(
      'fp-chicken',
    );
  });

  it('mengkalibrasi ulang hanya menu yang memakai bahan berubah harga dan menghitung pratinjau what-if', () => {
    const preview = previewCommodityPriceImpact({
      menus: TEST_MENUS,
      commodity: EGG_COMMODITY,
      newMarketPriceIdr: 36000, // +20%
    });
    expect(preview.affectedMenuCount).toBe(1);
    expect(preview.avgDeltaIdr).toBe(400); // 2000 -> 2400

    const result = applyCommodityPriceChangeToMenus({
      menus: TEST_MENUS,
      oldCommodity: EGG_COMMODITY,
      newCommodity: { ...EGG_COMMODITY, priceIdr: 36000 },
    });
    expect(result.affectedMenuCount).toBe(1);
    expect(result.updatedMenus[0]?.priceIdr).toBe(6400);
    expect(result.updatedMenus[0]?.ingredients[1]?.estimatedPriceIdr).toBe(2400);
    expect(result.updatedMenus[1]?.priceIdr).toBe(5000);
  });
});

describe('api/localStore — Alur laporan harga mahasiswa -> moderasi admin -> kalibrasi menu', () => {
  beforeEach(() => {
    vi.stubGlobal('window', {
      localStorage: createMemoryStorage(),
      sessionStorage: createMemoryStorage(),
    });
    vi.resetModules();
  });

  it('menerima laporan mahasiswa lalu mengkalibrasi komoditas & seluruh menu terkait saat disetujui admin', async () => {
    const {
      SAMPLE_FOOD_PRICES,
      addLocalPriceReport,
      getLocalFoodPrices,
      getLocalMenus,
      moderateLocalPriceReport,
    } = await import('../src/api/localStore');

    const egg = SAMPLE_FOOD_PRICES.find((f) => f.commodity === 'Telur Ayam Ras');
    expect(egg).toBeTruthy();
    if (!egg) return;

    const beforeMenu = getLocalMenus().find((m) => m.name === 'Nasi Telur Dadar + Tumis Kangkung');
    expect(beforeMenu).toBeTruthy();
    if (!beforeMenu) return;

    const report = addLocalPriceReport({
      foodPriceId: egg.id,
      reportedPriceIdr: 36000,
      marketSource: 'Pasar Baru Indramayu',
      reporterName: 'Raka',
      note: 'Telur naik jelang akhir bulan',
    });
    expect(report?.status).toBe('pending');
    if (!report) return;

    const moderation = moderateLocalPriceReport(report.id, 'approved');
    expect(moderation?.report.status).toBe('approved');
    expect(moderation?.affectedMenuCount).toBeGreaterThanOrEqual(5);

    const updatedEgg = getLocalFoodPrices().find((f) => f.id === egg.id);
    expect(updatedEgg?.priceIdr).toBe(36000);

    const afterMenu = getLocalMenus().find((m) => m.id === beforeMenu.id);
    expect(afterMenu?.priceIdr).toBeGreaterThan(beforeMenu.priceIdr);
  });
});
