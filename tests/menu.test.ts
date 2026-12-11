import { describe, expect, it } from 'vitest';
import { buildDailyPlan, listAlternativeMenusForSlot } from '../src/services/menu';
import type { MealLog, MenuItem } from '../src/types/domain';

function makeMenu(
  overrides: Partial<MenuItem> & Pick<MenuItem, 'id' | 'name' | 'mealType' | 'priceIdr' | 'kcal'>,
): MenuItem {
  return {
    cityId: 'indramayu',
    proteinG: 18,
    carbsG: 55,
    fatG: 12,
    ingredients: [
      { name: 'Bahan pokok', amount: '1 porsi', estimatedPriceIdr: overrides.priceIdr },
    ],
    steps: ['Siapkan bahan', 'Masak hingga matang', 'Sajikan hangat'],
    tags: ['masak_sendiri'],
    isInstantNoodle: false,
    verified: false,
    source: 'sample',
    ...overrides,
  };
}

const SAMPLE_CATALOG: MenuItem[] = [
  makeMenu({
    id: 'sarapan-oat-telur',
    name: 'Nasi Telur Dadar + Tumis Kangkung',
    mealType: 'sarapan',
    priceIdr: 6_000,
    kcal: 520,
    proteinG: 18,
  }),
  makeMenu({
    id: 'sarapan-bubur',
    name: 'Bubur Ayam Polos',
    mealType: 'sarapan',
    priceIdr: 5_000,
    kcal: 380,
    proteinG: 14,
    tags: ['beli_jadi'],
  }),
  makeMenu({
    id: 'siang-warteg-tongkol',
    name: 'Nasi Warteg: Tongkol Balado + Sayur Asem',
    mealType: 'siang',
    priceIdr: 9_500,
    kcal: 780,
    proteinG: 28,
    tags: ['beli_jadi', 'protein_tinggi'],
  }),
  makeMenu({
    id: 'siang-tempe-mendoan',
    name: 'Nasi + Tempe Mendoan + Sayur Lodeh',
    mealType: 'siang',
    priceIdr: 8_000,
    kcal: 740,
    proteinG: 20,
    tags: ['beli_jadi'],
  }),
  makeMenu({
    id: 'malam-bacem-bayam',
    name: 'Nasi + Tahu Tempe Bacem + Sayur Bayam',
    mealType: 'malam',
    priceIdr: 8_500,
    kcal: 680,
    proteinG: 24,
  }),
  makeMenu({
    id: 'malam-hemat-telur',
    name: 'Nasi + Telur Ceplok + Tumis Tauge',
    mealType: 'malam',
    priceIdr: 6_500,
    kcal: 620,
    proteinG: 17,
  }),
];

describe('services/menu — buildDailyPlan', () => {
  it('1. kasus normal: memilih menu paling mendekati target kalori dan muat di budget Rp25.000', () => {
    // Target 2000 kkal -> sarapan 500, siang 800, malam 700
    // Budget Rp25.000 -> sarapan 6.250, siang 10.000, malam 8.750
    const plan = buildDailyPlan({
      menus: SAMPLE_CATALOG,
      dailyBudgetIdr: 25_000,
      targetCalories: 2000,
    });

    expect(plan.status).toBe('ok');
    if (plan.status !== 'ok') return;

    expect(plan.slots.sarapan.menu.id).toBe('sarapan-oat-telur');
    expect(plan.slots.siang.menu.id).toBe('siang-warteg-tongkol');
    expect(plan.slots.malam.menu.id).toBe('malam-bacem-bayam');
    expect(plan.totalPriceIdr).toBe(24_000);
    expect(plan.remainingBudgetIdr).toBe(1_000);
  });

  it('2. kasus budget pas-pasan: berhasil meracik saat harga persis sama dengan batas slot', () => {
    // Termurah: sarapan 5.000, siang 8.000, malam 6.500
    // Dengan budget Rp20.000 -> sarapan 5.000, siang 8.000, malam 7.000 -> semua tepat muat!
    const plan = buildDailyPlan({
      menus: SAMPLE_CATALOG,
      dailyBudgetIdr: 20_000,
      targetCalories: 2000,
    });

    expect(plan.status).toBe('ok');
    if (plan.status !== 'ok') return;

    expect(plan.slots.sarapan.menu.id).toBe('sarapan-bubur');
    expect(plan.slots.siang.menu.id).toBe('siang-tempe-mendoan');
    expect(plan.slots.malam.menu.id).toBe('malam-hemat-telur');
    expect(plan.totalPriceIdr).toBe(19_500);
  });

  it('3. kasus budget terlalu rendah: mengembalikan kekurangan rupiah yang tepat', () => {
    // Budget Rp8.000 -> sarapan 2.000 (kurang 3.000), siang 3.200 (kurang 4.800), malam 2.800 (kurang 3.700)
    // Total kekurangan = 3.000 + 4.800 + 3.700 = 11.500
    const plan = buildDailyPlan({
      menus: SAMPLE_CATALOG,
      dailyBudgetIdr: 8_000,
      targetCalories: 2000,
    });

    expect(plan.status).toBe('budget_too_low');
    if (plan.status !== 'budget_too_low') return;

    expect(plan.kekurangan).toBe(11_500);
    expect(plan.missingSlots).toEqual(['sarapan', 'siang', 'malam']);
    expect(plan.minimumDailyBudgetIdr).toBe(20_000);
  });

  it('4. kasus tidak ada menu di salah satu slot: mengembalikan no_menu_available', () => {
    const withoutDinner = SAMPLE_CATALOG.filter((item) => item.mealType !== 'malam');
    const plan = buildDailyPlan({
      menus: withoutDinner,
      dailyBudgetIdr: 30_000,
      targetCalories: 2000,
    });

    expect(plan).toEqual({
      status: 'no_menu_available',
      emptySlots: ['malam'],
    });
  });

  it('5. kasus input tidak valid: mengembalikan invalid_input tanpa melempar exception', () => {
    const planNegative = buildDailyPlan({
      menus: SAMPLE_CATALOG,
      dailyBudgetIdr: -5_000,
      targetCalories: 2000,
    });
    expect(planNegative.status).toBe('invalid_input');

    const planZeroCalories = buildDailyPlan({
      menus: SAMPLE_CATALOG,
      dailyBudgetIdr: 25_000,
      targetCalories: 0,
    });
    expect(planZeroCalories.status).toBe('invalid_input');
  });

  it('menghindari pengulangan menu yang sama dalam 3 hari terakhir (aturan variasi)', () => {
    const recentLogs: MealLog[] = [
      {
        id: 'log-1',
        userId: 'user-1',
        logDate: '2026-11-27',
        mealType: 'sarapan',
        menuId: 'sarapan-oat-telur',
        priceIdr: 6000,
        kcal: 520,
      },
    ];

    const plan = buildDailyPlan({
      menus: SAMPLE_CATALOG,
      dailyBudgetIdr: 25_000,
      targetCalories: 2000,
      recentLogs,
      referenceDate: '2026-11-28',
    });

    expect(plan.status).toBe('ok');
    if (plan.status !== 'ok') return;
    // Karena sarapan-oat-telur baru dimakan kemarin, pilihan berganti ke sarapan-bubur
    expect(plan.slots.sarapan.menu.id).toBe('sarapan-bubur');
  });

  it('memprioritaskan mi instan + telur/sayur di atas mi polos dan membatasi maks 2x per minggu', () => {
    const noodleCatalog: MenuItem[] = [
      makeMenu({
        id: 'sarapan-normal',
        name: 'Nasi Uduk + Telur',
        mealType: 'sarapan',
        priceIdr: 6_000,
        kcal: 500,
      }),
      makeMenu({
        id: 'siang-mi-polos',
        name: 'Mi Instan Rebus Polos',
        mealType: 'siang',
        priceIdr: 4_000,
        kcal: 790, // sangat dekat target 800 kkal
        proteinG: 7,
        isInstantNoodle: true,
        tags: ['masak_sendiri'],
      }),
      makeMenu({
        id: 'siang-mi-telur-sayur',
        name: 'Mi Instan + Telur + Sawi Hijau',
        mealType: 'siang',
        priceIdr: 6_500,
        kcal: 550,
        proteinG: 16,
        isInstantNoodle: true,
        tags: ['masak_sendiri', 'pakai_telur', 'pakai_sayur'],
      }),
      makeMenu({
        id: 'siang-warteg-biasa',
        name: 'Nasi + Ayam Bakar + Lalapan',
        mealType: 'siang',
        priceIdr: 10_000,
        kcal: 760,
        proteinG: 28,
        tags: ['beli_jadi'],
      }),
      makeMenu({
        id: 'malam-normal',
        name: 'Nasi + Tahu Tempe',
        mealType: 'malam',
        priceIdr: 7_500,
        kcal: 690,
      }),
    ];

    // Saat kuota mi instan masih ada dan hanya membandingkan 2 opsi mi instan:
    const onlyNoodlesForLunch = noodleCatalog.filter((m) => m.id !== 'siang-warteg-biasa');
    const planWithEnrichedNoodle = buildDailyPlan({
      menus: onlyNoodlesForLunch,
      dailyBudgetIdr: 25_000,
      targetCalories: 2000,
    });
    expect(planWithEnrichedNoodle.status).toBe('ok');
    if (planWithEnrichedNoodle.status === 'ok') {
      expect(planWithEnrichedNoodle.slots.siang.menu.id).toBe('siang-mi-telur-sayur');
    }

    // Saat dalam 7 hari terakhir sudah 2x makan mi instan -> mi instan diblokir
    const logsTwoNoodles: MealLog[] = [
      {
        id: 'n1',
        userId: 'u1',
        logDate: '2026-11-24',
        mealType: 'siang',
        menuId: 'siang-mi-telur-sayur',
        priceIdr: 6500,
        kcal: 550,
      },
      {
        id: 'n2',
        userId: 'u1',
        logDate: '2026-11-26',
        mealType: 'siang',
        menuId: 'siang-mi-telur-sayur',
        priceIdr: 6500,
        kcal: 550,
      },
    ];

    const planAfterLimit = buildDailyPlan({
      menus: noodleCatalog,
      dailyBudgetIdr: 25_000,
      targetCalories: 2000,
      recentLogs: logsTwoNoodles,
      referenceDate: '2026-11-28',
    });
    expect(planAfterLimit.status).toBe('ok');
    if (planAfterLimit.status === 'ok') {
      expect(planAfterLimit.slots.siang.menu.isInstantNoodle).toBe(false);
      expect(planAfterLimit.slots.siang.menu.id).toBe('siang-warteg-biasa');
    }
  });

  it('menyusun daftar alternatif Ganti Menu dengan penanda muat budget vs lewat alokasi', () => {
    const expensiveLunch = makeMenu({
      id: 'siang-rendang',
      name: 'Nasi Padang Rendang',
      mealType: 'siang',
      priceIdr: 15_000,
      kcal: 850,
      proteinG: 32,
      tags: ['beli_jadi', 'protein_tinggi'],
    });

    const options = listAlternativeMenusForSlot({
      menus: [...SAMPLE_CATALOG, expensiveLunch],
      slot: 'siang',
      slotBudgetIdr: 10_000,
      slotTargetCalories: 800,
      currentMenuId: 'siang-warteg-tongkol',
    });

    expect(options).toHaveLength(3);
    expect(options[0]?.fitsBudget).toBe(true);
    expect(options[0]?.isCurrent).toBe(true);
    expect(options[2]?.menu.id).toBe('siang-rendang');
    expect(options[2]?.fitsBudget).toBe(false);
  });
});
