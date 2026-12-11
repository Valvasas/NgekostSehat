import { describe, expect, it } from 'vitest';
import {
  adjustPriceByCityIndex,
  calculateDailyBudget,
  splitDailyBudget,
  splitDailyCalories,
} from '../src/services/budget';

describe('services/budget — Pembagian 30 hari dan 25/40/35%', () => {
  it('memenuhi fixture wajib: budget bulanan Rp900.000 -> harian Rp30.000 -> 7500/12000/10500', () => {
    const daily = calculateDailyBudget(900_000);
    expect(daily).toBe(30_000);

    const slots = splitDailyBudget(daily);
    expect(slots).toEqual({
      sarapan: 7_500,
      siang: 12_000,
      malam: 10_500,
    });
    expect(slots.sarapan + slots.siang + slots.malam).toBe(daily);
  });

  it('membulatkan ke bawah saat budget bulanan tidak habis dibagi 30 agar tidak over-budget', () => {
    const daily = calculateDailyBudget(500_000);
    expect(daily).toBe(16_666);
    expect(daily * 30).toBeLessThanOrEqual(500_000);

    const slots = splitDailyBudget(daily);
    expect(slots.sarapan + slots.siang + slots.malam).toBeLessThanOrEqual(daily);
  });

  it('membagi target kalori sesuai proporsi 25% / 40% / 35%', () => {
    expect(splitDailyCalories(2000)).toEqual({
      sarapan: 500,
      siang: 800,
      malam: 700,
    });
  });

  it('menghitung harga efektif berdasarkan indeks harga kota', () => {
    expect(adjustPriceByCityIndex(10_000, 1.0)).toBe(10_000);
    expect(adjustPriceByCityIndex(10_000, 1.1)).toBe(11_000);
    expect(adjustPriceByCityIndex(10_000, 1.3)).toBe(13_000);
  });

  it('menolak input budget negatif atau priceIndex <= 0', () => {
    expect(() => calculateDailyBudget(-1000)).toThrow(RangeError);
    expect(() => splitDailyBudget(-1)).toThrow(RangeError);
    expect(() => splitDailyCalories(0)).toThrow(RangeError);
    expect(() => adjustPriceByCityIndex(5000, 0)).toThrow(RangeError);
  });
});
