import type {
  CookingModePreference,
  DailyPlanResult,
  DietaryRestriction,
  KostEquipment,
  MealLog,
  MenuItem,
  PlannedMenuSlot,
  PlanSlotType,
} from '../types/domain';
import {
  adjustPriceByCityIndex,
  SLOT_PROPORTIONS,
  splitDailyBudget,
  splitDailyCalories,
} from './budget';
import { matchesDietaryRestrictions, matchesKostEquipment } from './kostFilter';

const PLAN_SLOTS: PlanSlotType[] = ['sarapan', 'siang', 'malam'];

/** Batas maksimal konsumsi mi instan dalam 7 hari terakhir (aturan "pilihan, bukan pelarian"). */
export const MAX_WEEKLY_INSTANT_NOODLES = 2;

/** Rentang hari untuk rotasi variasi menu (hindari menu berulang dalam 3 hari terakhir). */
export const VARIETY_LOOKBACK_DAYS = 3;

export interface BuildDailyPlanInput {
  menus: readonly MenuItem[];
  dailyBudgetIdr: number;
  targetCalories: number;
  priceIndex?: number;
  cookingMode?: CookingModePreference;
  equipment?: KostEquipment;
  restrictions?: readonly DietaryRestriction[];
  recentLogs?: readonly MealLog[];
  /** Tanggal acuan `YYYY-MM-DD` (opsional agar perhitungan riwayat deterministik saat diuji). */
  referenceDate?: string;
}

export interface AlternativeMenuOption {
  menu: MenuItem;
  effectivePriceIdr: number;
  fitsBudget: boolean;
  isCurrent: boolean;
  calorieDiff: number;
  priceDiffFromBudget: number;
  recentlyEaten: boolean;
}

function parseISODateUTC(dateStr: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  return Date.UTC(year, month - 1, day);
}

function diffDaysBetween(olderDate: string, newerDate: string): number | null {
  const olderMs = parseISODateUTC(olderDate);
  const newerMs = parseISODateUTC(newerDate);
  if (olderMs === null || newerMs === null) {
    return null;
  }
  return Math.floor((newerMs - olderMs) / 86_400_000);
}

/**
 * Mengecek apakah menu mi instan sudah ditambah gizi (telur atau sayur, atau protein >= 10 g).
 */
export function isEnrichedInstantNoodle(menu: MenuItem): boolean {
  if (!menu.isInstantNoodle) {
    return false;
  }
  return (
    menu.tags.includes('pakai_telur') || menu.tags.includes('pakai_sayur') || menu.proteinG >= 10
  );
}

function isPlainInstantNoodle(menu: MenuItem): boolean {
  return menu.isInstantNoodle && !isEnrichedInstantNoodle(menu);
}

function matchesCookingMode(menu: MenuItem, cookingMode: CookingModePreference): boolean {
  if (cookingMode === 'campur') {
    return true;
  }
  return menu.tags.includes(cookingMode);
}

function summarizeRecentHistory(
  menus: readonly MenuItem[],
  recentLogs: readonly MealLog[],
  referenceDate?: string,
): { weeklyInstantCount: number; recent3DayMenuIds: Set<string> } {
  const menuById = new Map<string, MenuItem>();
  for (const menu of menus) {
    menuById.set(menu.id, menu);
  }

  let weeklyInstantCount = 0;
  const recent3DayMenuIds = new Set<string>();

  for (const log of recentLogs) {
    if (!log.menuId) {
      continue;
    }

    const daysAgo = referenceDate ? diffDaysBetween(log.logDate, referenceDate) : 0;
    if (daysAgo === null || daysAgo < 0 || daysAgo >= 7) {
      continue;
    }

    const loggedMenu = menuById.get(log.menuId);
    if (loggedMenu?.isInstantNoodle) {
      weeklyInstantCount += 1;
    }

    if (daysAgo < VARIETY_LOOKBACK_DAYS) {
      recent3DayMenuIds.add(log.menuId);
    }
  }

  return { weeklyInstantCount, recent3DayMenuIds };
}

function rankCandidates(
  candidates: Array<{ menu: MenuItem; effectivePriceIdr: number }>,
  slotTargetCalories: number,
  recent3DayMenuIds: Set<string>,
): Array<{ menu: MenuItem; effectivePriceIdr: number }> {
  return [...candidates].sort((a, b) => {
    // 1. Prioritaskan menu yang tidak dimakan dalam 3 hari terakhir
    const aRecent = recent3DayMenuIds.has(a.menu.id) ? 1 : 0;
    const bRecent = recent3DayMenuIds.has(b.menu.id) ? 1 : 0;
    if (aRecent !== bRecent) {
      return aRecent - bRecent;
    }

    // 2. Prioritaskan menu normal atau mi instan + telur/sayur di atas mi instan polos
    const aPlain = isPlainInstantNoodle(a.menu) ? 1 : 0;
    const bPlain = isPlainInstantNoodle(b.menu) ? 1 : 0;
    if (aPlain !== bPlain) {
      return aPlain - bPlain;
    }

    // 3. Urutkan berdasarkan kedekatan kalori ke target slot (25%/40%/35%)
    const aCalDiff = Math.abs(a.menu.kcal - slotTargetCalories);
    const bCalDiff = Math.abs(b.menu.kcal - slotTargetCalories);
    if (aCalDiff !== bCalDiff) {
      return aCalDiff - bCalDiff;
    }

    // 4. Jika sama dekat, utamakan protein lebih tinggi lalu harga lebih hemat
    if (a.menu.proteinG !== b.menu.proteinG) {
      return b.menu.proteinG - a.menu.proteinG;
    }

    return a.effectivePriceIdr - b.effectivePriceIdr;
  });
}

/**
 * Menyusun rencana menu 3x makan harian (sarapan, siang, malam) secara murni & deterministik.
 *
 * Aturan algoritma (Bagian 6 spesifikasi):
 * 1. Untuk tiap slot: filter menu sesuai `mealType`, preferensi mode masak, dan harga <= jatah slot.
 * 2. Batasi mi instan maksimal 2x per minggu (termasuk riwayat 7 hari terakhir + hari ini),
 *    serta dahulukan mi instan yang ditambah telur/sayur di atas mi polos.
 * 3. Urutkan berdasarkan variasi 3 hari terakhir lalu kedekatan kalori ke target slot.
 * 4. Jika ada slot yang tidak memiliki menu muat di budget, kembalikan
 *    `{ status: 'budget_too_low', kekurangan: <rupiah> }`.
 */
export function buildDailyPlan(input: BuildDailyPlanInput): DailyPlanResult {
  const priceIndex = input.priceIndex ?? 1;
  const cookingMode = input.cookingMode ?? 'campur';
  const equipment = input.equipment ?? 'semua_alat';
  const restrictions = input.restrictions ?? [];
  const recentLogs = input.recentLogs ?? [];

  if (
    !Array.isArray(input.menus) ||
    !Number.isFinite(input.dailyBudgetIdr) ||
    input.dailyBudgetIdr < 0 ||
    !Number.isFinite(input.targetCalories) ||
    input.targetCalories <= 0 ||
    !Number.isFinite(priceIndex) ||
    priceIndex <= 0
  ) {
    return {
      status: 'invalid_input',
      message: 'Budget harian, target kalori, dan daftar menu harus valid.',
    };
  }

  // Cek ketersediaan menu di katalog per slot (termasuk filter alat masak & pantangan ketat)
  const emptySlots: PlanSlotType[] = [];
  const strictlyEligibleBySlot = {} as Record<PlanSlotType, MenuItem[]>;
  for (const slot of PLAN_SLOTS) {
    const slotMenus = input.menus.filter((menu) => menu.mealType === slot);
    const eligible = slotMenus.filter(
      (menu) =>
        matchesDietaryRestrictions(menu, restrictions) && matchesKostEquipment(menu, equipment),
    );
    if (eligible.length === 0) {
      emptySlots.push(slot);
    }
    strictlyEligibleBySlot[slot] = eligible;
  }
  if (emptySlots.length > 0) {
    return {
      status: 'no_menu_available',
      emptySlots,
    };
  }

  const slotBudgets = splitDailyBudget(input.dailyBudgetIdr);
  const slotCalories = splitDailyCalories(input.targetCalories);
  const { weeklyInstantCount, recent3DayMenuIds } = summarizeRecentHistory(
    input.menus,
    recentLogs,
    input.referenceDate,
  );

  let remainingInstantQuota = Math.max(0, MAX_WEEKLY_INSTANT_NOODLES - weeklyInstantCount);

  // Tahap A: Pastikan setiap slot punya minimal 1 menu yang memenuhi aturan dan budget
  const missingSlots: PlanSlotType[] = [];
  let totalShortfall = 0;
  let minimumDailyBudgetIdr = 0;

  const slotPools = {} as Record<
    PlanSlotType,
    Array<{ menu: MenuItem; effectivePriceIdr: number }>
  >;

  for (const slot of PLAN_SLOTS) {
    const allInSlot = strictlyEligibleBySlot[slot];
    const modeFiltered = allInSlot.filter((menu) => matchesCookingMode(menu, cookingMode));
    const basePool = modeFiltered.length > 0 ? modeFiltered : allInSlot;

    const instantFiltered =
      remainingInstantQuota <= 0 ? basePool.filter((menu) => !menu.isInstantNoodle) : basePool;
    const eligiblePool = instantFiltered.length > 0 ? instantFiltered : basePool;

    const pricedPool = eligiblePool.map((menu) => ({
      menu,
      effectivePriceIdr: adjustPriceByCityIndex(menu.priceIdr, priceIndex),
    }));

    const affordable = pricedPool.filter((item) => item.effectivePriceIdr <= slotBudgets[slot]);
    if (affordable.length === 0) {
      const cheapestPrice = Math.min(...pricedPool.map((item) => item.effectivePriceIdr));
      totalShortfall += Math.max(0, cheapestPrice - slotBudgets[slot]);
      missingSlots.push(slot);

      const neededDailyForSlot = Math.ceil(cheapestPrice / SLOT_PROPORTIONS[slot]);
      if (neededDailyForSlot > minimumDailyBudgetIdr) {
        minimumDailyBudgetIdr = neededDailyForSlot;
      }
    }

    slotPools[slot] = affordable;
  }

  if (missingSlots.length > 0) {
    return {
      status: 'budget_too_low',
      kekurangan: totalShortfall,
      missingSlots,
      minimumDailyBudgetIdr,
    };
  }

  // Tahap B: Pilih menu terbaik tiap slot sambil menjaga kuota mi instan maksimal 2x/minggu
  const chosenSlots = {} as Record<PlanSlotType, PlannedMenuSlot>;

  for (const slot of PLAN_SLOTS) {
    let candidates = slotPools[slot];
    if (remainingInstantQuota <= 0) {
      const nonInstant = candidates.filter((item) => !item.menu.isInstantNoodle);
      if (nonInstant.length > 0) {
        candidates = nonInstant;
      } else {
        // Semua pilihan di slot ini mi instan dan kuota habis -> anggap tidak ada menu non-mi yang muat
        const allSlotNonInstant = input.menus
          .filter((menu) => menu.mealType === slot && !menu.isInstantNoodle)
          .map((menu) => ({
            menu,
            effectivePriceIdr: adjustPriceByCityIndex(menu.priceIdr, priceIndex),
          }));

        if (allSlotNonInstant.length > 0) {
          const cheapestNonInstant = Math.min(
            ...allSlotNonInstant.map((item) => item.effectivePriceIdr),
          );
          return {
            status: 'budget_too_low',
            kekurangan: Math.max(1, cheapestNonInstant - slotBudgets[slot]),
            missingSlots: [slot],
            minimumDailyBudgetIdr: Math.ceil(cheapestNonInstant / SLOT_PROPORTIONS[slot]),
          };
        }

        return {
          status: 'no_menu_available',
          emptySlots: [slot],
        };
      }
    }

    const ranked = rankCandidates(candidates, slotCalories[slot], recent3DayMenuIds);
    const picked = ranked[0];
    if (!picked) {
      return {
        status: 'no_menu_available',
        emptySlots: [slot],
      };
    }

    if (picked.menu.isInstantNoodle) {
      remainingInstantQuota = Math.max(0, remainingInstantQuota - 1);
    }

    chosenSlots[slot] = {
      slot,
      allocatedBudgetIdr: slotBudgets[slot],
      targetCalories: slotCalories[slot],
      effectivePriceIdr: picked.effectivePriceIdr,
      menu: picked.menu,
    };
  }

  const totalPriceIdr =
    chosenSlots.sarapan.effectivePriceIdr +
    chosenSlots.siang.effectivePriceIdr +
    chosenSlots.malam.effectivePriceIdr;
  const totalKcal =
    chosenSlots.sarapan.menu.kcal + chosenSlots.siang.menu.kcal + chosenSlots.malam.menu.kcal;
  const totalProteinG =
    chosenSlots.sarapan.menu.proteinG +
    chosenSlots.siang.menu.proteinG +
    chosenSlots.malam.menu.proteinG;

  return {
    status: 'ok',
    slots: {
      sarapan: chosenSlots.sarapan,
      siang: chosenSlots.siang,
      malam: chosenSlots.malam,
    },
    totalPriceIdr,
    remainingBudgetIdr: Math.max(0, input.dailyBudgetIdr - totalPriceIdr),
    totalKcal,
    totalProteinG,
  };
}

/**
 * Menyusun daftar alternatif untuk sheet **Ganti Menu** (`B4` di Figma),
 * lengkap dengan penanda `fitsBudget` agar menu yang lewat alokasi tetap terlihat namun terpisah.
 */
export function listAlternativeMenusForSlot(params: {
  menus: readonly MenuItem[];
  slot: PlanSlotType;
  slotBudgetIdr: number;
  slotTargetCalories: number;
  currentMenuId?: string;
  priceIndex?: number;
  filter?: 'semua' | 'beli_jadi' | 'masak_sendiri' | 'protein_tinggi';
  equipment?: KostEquipment;
  restrictions?: readonly DietaryRestriction[];
  recentLogs?: readonly MealLog[];
  referenceDate?: string;
}): AlternativeMenuOption[] {
  const priceIndex = params.priceIndex ?? 1;
  const filter = params.filter ?? 'semua';
  const equipment = params.equipment ?? 'semua_alat';
  const restrictions = params.restrictions ?? [];
  const recentLogs = params.recentLogs ?? [];
  const { recent3DayMenuIds } = summarizeRecentHistory(
    params.menus,
    recentLogs,
    params.referenceDate,
  );

  const filtered = params.menus.filter((menu) => {
    if (menu.mealType !== params.slot) {
      return false;
    }
    if (!matchesDietaryRestrictions(menu, restrictions)) {
      return false;
    }
    if (!matchesKostEquipment(menu, equipment)) {
      return false;
    }
    if (filter === 'beli_jadi') {
      return menu.tags.includes('beli_jadi');
    }
    if (filter === 'masak_sendiri') {
      return menu.tags.includes('masak_sendiri');
    }
    if (filter === 'protein_tinggi') {
      return menu.proteinG >= 20 || menu.tags.includes('protein_tinggi');
    }
    return true;
  });

  return filtered
    .map((menu) => {
      const effectivePriceIdr = adjustPriceByCityIndex(menu.priceIdr, priceIndex);
      return {
        menu,
        effectivePriceIdr,
        fitsBudget: effectivePriceIdr <= params.slotBudgetIdr,
        isCurrent: menu.id === params.currentMenuId,
        calorieDiff: Math.abs(menu.kcal - params.slotTargetCalories),
        priceDiffFromBudget: effectivePriceIdr - params.slotBudgetIdr,
        recentlyEaten: recent3DayMenuIds.has(menu.id),
      };
    })
    .sort((a, b) => {
      // Menu yang muat budget tampil dulu, lalu kedekatan kalori
      if (a.fitsBudget !== b.fitsBudget) {
        return a.fitsBudget ? -1 : 1;
      }
      if (a.calorieDiff !== b.calorieDiff) {
        return a.calorieDiff - b.calorieDiff;
      }
      return a.effectivePriceIdr - b.effectivePriceIdr;
    });
}
