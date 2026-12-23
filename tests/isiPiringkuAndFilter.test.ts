import { describe, expect, it } from 'vitest';
import { SAMPLE_MENUS } from '../src/api/localStore';
import { calculateIsiPiringkuScore, menuHasVegetableOrFruit } from '../src/services/isiPiringku';
import {
  isRiceCookerFriendlyCookMenu,
  matchesDietaryRestrictions,
  matchesKostEquipment,
} from '../src/services/kostFilter';
import { buildDailyPlan } from '../src/services/menu';
import type { DietaryRestriction, KostEquipment, MenuItem } from '../src/types/domain';

function makeMenu(overrides: Partial<MenuItem> & Pick<MenuItem, 'id' | 'name'>): MenuItem {
  return {
    cityId: 'indramayu',
    mealType: 'siang',
    priceIdr: 8000,
    kcal: 600,
    proteinG: 20,
    carbsG: 70,
    fatG: 16,
    ingredients: [],
    steps: ['Rebus bahan hingga matang'],
    tags: ['masak_sendiri'],
    isInstantNoodle: false,
    verified: true,
    source: 'sample',
    ...overrides,
  };
}

describe('services/isiPiringku — Skor keseimbangan gizi harian Kemenkes RI', () => {
  it('memberi skor tinggi (>=80) untuk 3 piring lengkap protein + sayur & proporsi makro ideal', () => {
    const menus: MenuItem[] = [
      makeMenu({
        id: 'm1',
        name: 'Nasi Telur Dadar + Tumis Kangkung',
        proteinG: 18,
        carbsG: 65,
        fatG: 14,
        tags: ['masak_sendiri', 'pakai_sayur'],
      }),
      makeMenu({
        id: 'm2',
        name: 'Nasi + Tumis Ayam Suwir Buncis',
        proteinG: 26,
        carbsG: 75,
        fatG: 15,
        tags: ['masak_sendiri', 'pakai_sayur'],
      }),
      makeMenu({
        id: 'm3',
        name: 'Nasi + Pepes Tahu Jamur + Sayur Bening',
        proteinG: 20,
        carbsG: 68,
        fatG: 12,
        tags: ['masak_sendiri', 'pakai_sayur'],
      }),
    ];

    const res = calculateIsiPiringkuScore({ menus, weightKg: 58 });
    expect(res.score).toBeGreaterThanOrEqual(80);
    expect(res.grade).toBe('Sangat Seimbang');
    expect(res.tone).toBe('emerald');
    expect(res.vegSlotsCount).toBe(3);
  });

  it('menjatuhkan skor untuk kombinasi minim sayur dan mi instan polos', () => {
    const menus: MenuItem[] = [
      makeMenu({
        id: 'n1',
        name: 'Mi Instan Rebus Polos',
        proteinG: 7,
        carbsG: 62,
        fatG: 14,
        isInstantNoodle: true,
      }),
      makeMenu({
        id: 'n2',
        name: 'Bubur Polos',
        proteinG: 8,
        carbsG: 68,
        fatG: 6,
      }),
      makeMenu({
        id: 'n3',
        name: 'Roti Tawar Kosong',
        proteinG: 6,
        carbsG: 50,
        fatG: 5,
      }),
    ];

    const res = calculateIsiPiringkuScore({ menus, weightKg: 60 });
    expect(res.score).toBeLessThan(60);
    expect(res.grade).toBe('Perlu Sayur/Protein');
    expect(res.tone).toBe('red');
    expect(res.vegSlotsCount).toBe(0);
    expect(res.summaryTip.toLowerCase()).toContain('mi instan polos');
  });

  it('mendeteksi sayur & buah baik lewat tag pakai_sayur maupun nama/bahan', () => {
    expect(
      menuHasVegetableOrFruit(
        makeMenu({ id: 'v1', name: 'Oatmeal Pisang', tags: ['masak_sendiri'] }),
      ),
    ).toBe(true);
    expect(
      menuHasVegetableOrFruit(
        makeMenu({ id: 'v2', name: 'Nasi Telur Polos', tags: ['masak_sendiri'] }),
      ),
    ).toBe(false);
  });
});

describe('services/kostFilter — Filter alat masak & pantangan anak kost', () => {
  it('membedakan menu rice cooker, panci listrik, dan tanpa masak secara akurat', () => {
    const steamRiceCooker = makeMenu({
      id: 'rc',
      name: 'Nasi + Tahu Kukus',
      steps: ['Kukus tahu di atas nasi rice cooker'],
      tags: ['masak_sendiri'],
    });
    const stirFry = makeMenu({
      id: 'sf',
      name: 'Nasi Telur Dadar + Tumis Kangkung',
      steps: ['Dadar telur di wajan lalu tumis kangkung'],
      tags: ['masak_sendiri'],
    });
    const deepFry = makeMenu({
      id: 'df',
      name: 'Nasi + Lele Goreng + Sayur Sop',
      steps: ['Goreng lele sampai garing'],
      tags: ['masak_sendiri'],
    });
    const buyReady = makeMenu({
      id: 'br',
      name: 'Soto Ayam Bening',
      tags: ['beli_jadi'],
    });

    expect(isRiceCookerFriendlyCookMenu(steamRiceCooker)).toBe(true);
    expect(matchesKostEquipment(steamRiceCooker, 'rice_cooker')).toBe(true);
    expect(matchesKostEquipment(stirFry, 'rice_cooker')).toBe(false);
    expect(matchesKostEquipment(stirFry, 'panci_listrik')).toBe(true);
    expect(matchesKostEquipment(deepFry, 'panci_listrik')).toBe(false);
    expect(matchesKostEquipment(buyReady, 'tanpa_masak')).toBe(true);
    expect(matchesKostEquipment(steamRiceCooker, 'tanpa_masak')).toBe(false);
  });

  it('menyaring menu pedas, seafood, dan pemicu maag tanpa memblokir merica biasa', () => {
    const spicyMenu = makeMenu({ id: 's1', name: 'Nasi Ayam Geprek Sambal Bawang' });
    const mericaMenu = makeMenu({
      id: 's2',
      name: 'Nasi Sup Ayam Wortel',
      ingredients: [
        { name: 'Bawang putih & merica', amount: 'secukupnya', estimatedPriceIdr: 500 },
      ],
    });
    const seafoodMenu = makeMenu({ id: 's3', name: 'Nasi Tongkol Balado' });
    const asemMenu = makeMenu({ id: 's4', name: 'Sayur Asem Hangat' });

    expect(matchesDietaryRestrictions(spicyMenu, ['tanpa_pedas'])).toBe(false);
    expect(matchesDietaryRestrictions(mericaMenu, ['tanpa_pedas'])).toBe(true);
    expect(matchesDietaryRestrictions(seafoodMenu, ['tanpa_seafood'])).toBe(false);
    expect(matchesDietaryRestrictions(asemMenu, ['ramah_maag'])).toBe(false);
    expect(matchesDietaryRestrictions(mericaMenu, ['ramah_maag'])).toBe(true);
  });

  it('katalog SAMPLE_MENUS pada budget Rp25.000 tetap berhasil meracik 3 piring di seluruh kombinasi alat & pantangan tunggal', () => {
    const equipments: KostEquipment[] = [
      'semua_alat',
      'rice_cooker',
      'panci_listrik',
      'tanpa_masak',
    ];
    for (const equipment of equipments) {
      const plan = buildDailyPlan({
        menus: SAMPLE_MENUS,
        dailyBudgetIdr: 25_000,
        targetCalories: 2000,
        equipment,
      });
      expect(plan.status, `equipment=${equipment}`).toBe('ok');
      if (plan.status === 'ok') {
        expect(matchesKostEquipment(plan.slots.sarapan.menu, equipment)).toBe(true);
        expect(matchesKostEquipment(plan.slots.siang.menu, equipment)).toBe(true);
        expect(matchesKostEquipment(plan.slots.malam.menu, equipment)).toBe(true);
      }
    }

    const restrictionSets: DietaryRestriction[][] = [
      ['tanpa_pedas'],
      ['tanpa_seafood'],
      ['ramah_maag'],
      ['tanpa_pedas', 'tanpa_seafood'],
    ];
    for (const restrictions of restrictionSets) {
      const plan = buildDailyPlan({
        menus: SAMPLE_MENUS,
        dailyBudgetIdr: 25_000,
        targetCalories: 2000,
        restrictions,
      });
      expect(plan.status, `restrictions=${restrictions.join(',')}`).toBe('ok');
      if (plan.status === 'ok') {
        expect(matchesDietaryRestrictions(plan.slots.sarapan.menu, restrictions)).toBe(true);
        expect(matchesDietaryRestrictions(plan.slots.siang.menu, restrictions)).toBe(true);
        expect(matchesDietaryRestrictions(plan.slots.malam.menu, restrictions)).toBe(true);
      }
    }
  });
});
