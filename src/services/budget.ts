import type { SlotBreakdown } from '../types/domain';

/**
 * Jumlah hari standar dalam satu siklus anggaran bulanan anak kost (30 hari = 90 piring).
 */
export const DAYS_IN_PLAN_MONTH = 30;

/**
 * Pembagian proporsi budget dan kalori untuk 3 waktu makan utama:
 * - Sarapan    : 25% (energi pagi ringan sebelum kuliah/kerja)
 * - Makan Siang: 40% (porsi utama paling mengenyangkan di siang hari)
 * - Makan Malam: 35% (pemulihan energi sore/malam tanpa berlebihan)
 */
export const SLOT_PROPORTIONS: SlotBreakdown = {
  sarapan: 0.25,
  siang: 0.4,
  malam: 0.35,
};

/**
 * Menghitung budget makan harian dari budget bulanan (`Math.floor(bulanan / 30)`).
 * Menggunakan pembulatan ke bawah agar total pengeluaran 30 hari tidak melampaui budget bulanan.
 */
export function calculateDailyBudget(monthlyBudgetIdr: number): number {
  if (!Number.isFinite(monthlyBudgetIdr) || monthlyBudgetIdr < 0) {
    throw new RangeError('Budget bulanan harus berupa angka >= 0.');
  }
  return Math.floor(monthlyBudgetIdr / DAYS_IN_PLAN_MONTH);
}

/**
 * Membagi budget harian ke slot sarapan (25%), siang (40%), dan malam (35%).
 * Pembulatan ke bawah per slot menjamin jumlah ketiga slot <= `dailyBudgetIdr`.
 */
export function splitDailyBudget(dailyBudgetIdr: number): SlotBreakdown {
  if (!Number.isFinite(dailyBudgetIdr) || dailyBudgetIdr < 0) {
    throw new RangeError('Budget harian harus berupa angka >= 0.');
  }

  return {
    sarapan: Math.floor(dailyBudgetIdr * SLOT_PROPORTIONS.sarapan),
    siang: Math.floor(dailyBudgetIdr * SLOT_PROPORTIONS.siang),
    malam: Math.floor(dailyBudgetIdr * SLOT_PROPORTIONS.malam),
  };
}

/**
 * Membagi target kalori harian ke slot sarapan (25%), siang (40%), dan malam (35%).
 */
export function splitDailyCalories(targetCalories: number): SlotBreakdown {
  if (!Number.isFinite(targetCalories) || targetCalories <= 0) {
    throw new RangeError('Target kalori harian harus berupa angka positif.');
  }

  return {
    sarapan: Math.round(targetCalories * SLOT_PROPORTIONS.sarapan),
    siang: Math.round(targetCalories * SLOT_PROPORTIONS.siang),
    malam: Math.round(targetCalories * SLOT_PROPORTIONS.malam),
  };
}

/**
 * Menyesuaikan harga dasar menu (basis Indramayu = 1,00) dengan indeks harga kota (`cities.price_index`).
 */
export function adjustPriceByCityIndex(basePriceIdr: number, priceIndex = 1): number {
  if (!Number.isFinite(basePriceIdr) || basePriceIdr < 0) {
    throw new RangeError('Harga dasar harus berupa angka >= 0.');
  }
  if (!Number.isFinite(priceIndex) || priceIndex <= 0) {
    throw new RangeError('Indeks harga kota harus lebih besar dari 0.');
  }
  return Math.round(basePriceIdr * priceIndex);
}
