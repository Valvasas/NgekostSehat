import type { FoodPriceItem, MenuItem } from '../types/domain';

/**
 * Mesin murni sinkronisasi relasional Harga Bahan Pangan -> Harga Modal Menu.
 *
 * Saat harga pasar bahan (mis. Telur Ayam Ras) naik dari Rp29.500/kg menjadi Rp33.000/kg,
 * modul ini menghitung rasio perubahan harga dan secara deterministik menyesuaikan:
 * 1. Biaya takaran porsi komoditas (`calculateSuggestedPortionPrice`).
 * 2. Harga estimasi bahan & total harga porsi di seluruh menu yang memakainya.
 *
 * 100% fungsi murni tanpa DOM/network agar bisa dipakai untuk live preview maupun pengujian unit.
 */

const COMMODITY_MATCH_RULES: Array<{
  commodityKeywords: string[];
  ingredientKeywords: string[];
  excludeIngredients?: string[];
}> = [
  {
    commodityKeywords: ['beras medium'],
    ingredientKeywords: ['beras medium'],
  },
  {
    commodityKeywords: ['beras premium'],
    ingredientKeywords: ['beras premium'],
  },
  {
    commodityKeywords: ['telur'],
    ingredientKeywords: ['telur'],
  },
  {
    commodityKeywords: ['daging ayam', 'ayam ras'],
    ingredientKeywords: ['daging ayam', 'ayam goreng', 'ayam geprek', 'ayam pop', 'ayam suwir'],
    excludeIngredients: ['bubur ayam', 'soto ayam'],
  },
  {
    commodityKeywords: ['tongkol'],
    ingredientKeywords: ['tongkol'],
  },
  {
    commodityKeywords: ['kembung'],
    ingredientKeywords: ['kembung'],
  },
  {
    commodityKeywords: ['lele'],
    ingredientKeywords: ['lele'],
  },
  {
    commodityKeywords: ['tempe'],
    ingredientKeywords: ['tempe'],
  },
  {
    commodityKeywords: ['tahu'],
    ingredientKeywords: ['tahu'],
  },
  {
    commodityKeywords: ['mi instan'],
    ingredientKeywords: ['mi instan'],
  },
  {
    commodityKeywords: ['kangkung'],
    ingredientKeywords: ['kangkung'],
  },
  {
    commodityKeywords: ['bayam'],
    ingredientKeywords: ['bayam'],
  },
  {
    commodityKeywords: ['sawi', 'pakcoy'],
    ingredientKeywords: ['sawi', 'pakcoy'],
  },
  {
    commodityKeywords: ['paket sayur sop', 'capcay'],
    ingredientKeywords: ['sayur sop', 'capcay'],
  },
  {
    commodityKeywords: ['wortel'],
    ingredientKeywords: ['wortel'],
  },
  {
    commodityKeywords: ['kol', 'kubis'],
    ingredientKeywords: ['kol', 'kubis'],
  },
  {
    commodityKeywords: ['pisang'],
    ingredientKeywords: ['pisang'],
  },
  {
    commodityKeywords: ['susu'],
    ingredientKeywords: ['susu'],
  },
  {
    commodityKeywords: ['cabai', 'rawit'],
    ingredientKeywords: ['cabai', 'rawit', 'sambal'],
  },
  {
    commodityKeywords: ['kecap'],
    ingredientKeywords: ['kecap'],
  },
  {
    commodityKeywords: ['minyak goreng', 'minyakita'],
    ingredientKeywords: ['minyak'],
  },
  {
    commodityKeywords: ['bawang merah'],
    ingredientKeywords: ['bawang merah'],
  },
  {
    commodityKeywords: ['bawang putih'],
    ingredientKeywords: ['bawang putih'],
  },
  {
    commodityKeywords: ['gula pasir', 'gula'],
    ingredientKeywords: ['gula'],
  },
];

/**
 * Membulatkan harga ke kelipatan Rp50 terdekat agar tampilan tetap rapi dan realistis.
 */
export function roundToNearest50(value: number): number {
  return Math.max(50, Math.round(value / 50) * 50);
}

/**
 * Menghitung saran biaya modal per porsi secara proporsional terhadap perubahan harga pasar.
 */
export function calculateSuggestedPortionPrice(params: {
  oldMarketPriceIdr: number;
  oldPortionPriceIdr: number;
  newMarketPriceIdr: number;
}): number {
  const { oldMarketPriceIdr, oldPortionPriceIdr, newMarketPriceIdr } = params;
  if (!Number.isFinite(newMarketPriceIdr) || newMarketPriceIdr <= 0) {
    return 0;
  }
  if (
    !Number.isFinite(oldMarketPriceIdr) ||
    oldMarketPriceIdr <= 0 ||
    !Number.isFinite(oldPortionPriceIdr) ||
    oldPortionPriceIdr <= 0
  ) {
    return Math.max(0, Math.round(newMarketPriceIdr));
  }
  return roundToNearest50((oldPortionPriceIdr * newMarketPriceIdr) / oldMarketPriceIdr);
}

function ingredientMatchesCommodityName(ingredientName: string, commodityName: string): boolean {
  const ingLower = ingredientName.toLowerCase();
  const comLower = commodityName.toLowerCase();

  for (const rule of COMMODITY_MATCH_RULES) {
    const isTargetCommodity = rule.commodityKeywords.some((kw) => comLower.includes(kw));
    if (!isTargetCommodity) {
      continue;
    }
    if (rule.excludeIngredients?.some((ex) => ingLower.includes(ex))) {
      return false;
    }
    return rule.ingredientKeywords.some((kw) => ingLower.includes(kw));
  }

  // Fallback pencocokan sederhana jika admin menambah komoditas baru di luar daftar default
  const firstWord = comLower.split(/\s+/)[0] ?? '';
  return firstWord.length >= 4 && ingLower.includes(firstWord);
}

/**
 * Mencocokkan satu nama bahan menu ke data komoditas acuan pasar bila relevan.
 */
export function matchIngredientToCommodity(
  ingredientName: string,
  commodities: readonly FoodPriceItem[],
): FoodPriceItem | null {
  for (const commodity of commodities) {
    if (ingredientMatchesCommodityName(ingredientName, commodity.commodity)) {
      return commodity;
    }
  }
  return null;
}

/**
 * Pratinjau dampak (what-if) sebelum harga bahan pangan diubah oleh Admin atau dilaporkan mahasiswa.
 */
export function previewCommodityPriceImpact(params: {
  menus: readonly MenuItem[];
  commodity: FoodPriceItem;
  newMarketPriceIdr: number;
}): { affectedMenuCount: number; sampleMenuNames: string[]; avgDeltaIdr: number } {
  const { menus, commodity, newMarketPriceIdr } = params;
  const { updatedMenus, affectedMenuCount } = applyCommodityPriceChangeToMenus({
    menus,
    oldCommodity: commodity,
    newCommodity: { ...commodity, priceIdr: newMarketPriceIdr },
  });

  if (affectedMenuCount === 0) {
    // Jika harga baru sama persis, tetap hitung jumlah menu yang memakai bahan tersebut untuk konteks UX
    const usingMenus = menus.filter((m) =>
      m.ingredients.some((ing) => matchIngredientToCommodity(ing.name, [commodity]) !== null),
    );
    return {
      affectedMenuCount: usingMenus.length,
      sampleMenuNames: usingMenus.slice(0, 3).map((m) => m.name),
      avgDeltaIdr: 0,
    };
  }

  const changedMenus: Array<{ name: string; delta: number }> = [];
  for (let i = 0; i < menus.length; i += 1) {
    const before = menus[i];
    const after = updatedMenus[i];
    if (before && after && after.priceIdr !== before.priceIdr) {
      changedMenus.push({ name: after.name, delta: after.priceIdr - before.priceIdr });
    }
  }

  const totalDelta = changedMenus.reduce((sum, c) => sum + c.delta, 0);
  const avgDeltaIdr = changedMenus.length > 0 ? Math.round(totalDelta / changedMenus.length) : 0;

  return {
    affectedMenuCount,
    sampleMenuNames: changedMenus.slice(0, 3).map((c) => c.name),
    avgDeltaIdr,
  };
}

/**
 * Mengkalibrasi ulang estimasi harga bahan & harga total porsi seluruh menu yang
 * memakai komoditas yang mengalami perubahan harga pasar.
 */
export function applyCommodityPriceChangeToMenus(params: {
  menus: readonly MenuItem[];
  oldCommodity: FoodPriceItem;
  newCommodity: FoodPriceItem;
}): { updatedMenus: MenuItem[]; affectedMenuCount: number } {
  const { menus, oldCommodity, newCommodity } = params;
  if (
    !Number.isFinite(oldCommodity.priceIdr) ||
    oldCommodity.priceIdr <= 0 ||
    !Number.isFinite(newCommodity.priceIdr) ||
    newCommodity.priceIdr <= 0
  ) {
    return { updatedMenus: [...menus], affectedMenuCount: 0 };
  }

  const ratio = newCommodity.priceIdr / oldCommodity.priceIdr;
  if (Math.abs(ratio - 1) < 0.001) {
    return { updatedMenus: [...menus], affectedMenuCount: 0 };
  }

  let affectedMenuCount = 0;
  const updatedMenus = menus.map((menu) => {
    let menuChanged = false;
    let totalDelta = 0;

    const nextIngredients = menu.ingredients.map((ing) => {
      if (!matchIngredientToCommodity(ing.name, [newCommodity])) {
        return ing;
      }
      const nextPrice = roundToNearest50(ing.estimatedPriceIdr * ratio);
      const delta = nextPrice - ing.estimatedPriceIdr;
      if (delta !== 0) {
        menuChanged = true;
        totalDelta += delta;
        return { ...ing, estimatedPriceIdr: nextPrice };
      }
      return ing;
    });

    if (!menuChanged) {
      return menu;
    }

    affectedMenuCount += 1;
    return {
      ...menu,
      ingredients: nextIngredients,
      priceIdr: Math.max(1000, roundToNearest50(menu.priceIdr + totalDelta)),
    };
  });

  return { updatedMenus, affectedMenuCount };
}
