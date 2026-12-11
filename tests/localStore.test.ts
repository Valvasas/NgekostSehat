import { describe, expect, it } from 'vitest';
import { SAMPLE_CITIES, SAMPLE_MENUS, SAMPLE_PLACES } from '../src/api/localStore';
import { buildDailyPlan } from '../src/services/menu';

describe('api/localStore — Konsistensi katalog demo lokal & mode fallback', () => {
  it('menyediakan 3 kota, 33 menu contoh (semua verified=false), dan 3 lokasi approved', () => {
    expect(SAMPLE_CITIES).toHaveLength(3);
    expect(SAMPLE_MENUS).toHaveLength(33);
    expect(SAMPLE_MENUS.every((m) => m.verified === false && m.source === 'sample')).toBe(true);
    expect(SAMPLE_PLACES.every((p) => p.status === 'approved')).toBe(true);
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
