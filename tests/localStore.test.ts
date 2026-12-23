import { describe, expect, it } from 'vitest';
import {
  SAMPLE_CITIES,
  SAMPLE_FOOD_PRICES,
  SAMPLE_MENUS,
  SAMPLE_PLACES,
} from '../src/api/localStore';
import { buildDailyPlan } from '../src/services/menu';

describe('api/localStore — Konsistensi katalog demo lokal & patokan harga pangan Indramayu', () => {
  it('menyediakan 6 kota, 24 harga pangan Indramayu, 39 menu (terkalibrasi & sampel), dan 14 lokasi (12 approved + 2 pending)', () => {
    expect(SAMPLE_CITIES).toHaveLength(6);
    expect(SAMPLE_FOOD_PRICES).toHaveLength(24);
    expect(SAMPLE_MENUS).toHaveLength(39);

    const verifiedMenus = SAMPLE_MENUS.filter((m) => m.verified);
    const sampleMenus = SAMPLE_MENUS.filter((m) => !m.verified);
    expect(verifiedMenus.length).toBeGreaterThanOrEqual(16);
    expect(verifiedMenus.every((m) => m.source === 'patokan_pasar_indramayu_2026')).toBe(true);
    expect(sampleMenus.every((m) => m.source === 'sample')).toBe(true);

    const approvedPlaces = SAMPLE_PLACES.filter((p) => p.status === 'approved');
    const pendingPlaces = SAMPLE_PLACES.filter((p) => p.status === 'pending');
    expect(approvedPlaces).toHaveLength(12);
    expect(pendingPlaces).toHaveLength(2);
  });

  it('katalog lokal dapat diracik buildDailyPlan untuk budget normal maupun deteksi budget terlalu rendah', () => {
    const okPlan = buildDailyPlan({
      menus: SAMPLE_MENUS,
      dailyBudgetIdr: 25_000,
      targetCalories: 2092,
    });
    expect(okPlan.status).toBe('ok');

    const lowPlan = buildDailyPlan({
      menus: SAMPLE_MENUS,
      dailyBudgetIdr: 8_000,
      targetCalories: 2092,
    });
    expect(lowPlan.status).toBe('budget_too_low');
    if (lowPlan.status === 'budget_too_low') {
      expect(lowPlan.kekurangan).toBeGreaterThan(0);
    }
  });
});
