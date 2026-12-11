import { describe, expect, it } from 'vitest';
import {
  calculateBMR,
  calculateIMT,
  calculateNutritionProfile,
  calculateTargetCalories,
  calculateTDEE,
  classifyIMT,
} from '../src/services/gizi';

describe('services/gizi — Rumus Kemenkes & Mifflin-St Jeor', () => {
  it('memenuhi fixture wajib: pria 70 kg, 170 cm, 20 tahun, aktivitas ringan', () => {
    const result = calculateNutritionProfile({
      sex: 'pria',
      weightKg: 70,
      heightCm: 170,
      age: 20,
      activityLevel: 'ringan',
      goal: 'jaga',
    });

    expect(result.imt).toBeCloseTo(24.22, 2);
    expect(result.imtCategory).toBe('normal');
    expect(result.bmr).toBeCloseTo(1667.5, 2);
    expect(result.tdee).toBeCloseTo(2292.81, 2);
    expect(result.targetCalories).toBeCloseTo(2292.81, 2);
  });

  it('menghitung BMR wanita dengan offset -161 dengan benar', () => {
    const bmr = calculateBMR({
      sex: 'wanita',
      weightKg: 52,
      heightCm: 158,
      age: 20,
    });
    // 10*52 + 6.25*158 - 5*20 - 161 = 520 + 987.5 - 100 - 161 = 1246.5
    expect(bmr).toBeCloseTo(1246.5, 2);
  });

  it('mengklasifikasikan seluruh 5 kategori IMT Kemenkes tanpa celah desimal', () => {
    expect(classifyIMT(16.99)).toBe('sangat_kurus');
    expect(classifyIMT(17.0)).toBe('kurus');
    expect(classifyIMT(18.44)).toBe('kurus');
    expect(classifyIMT(18.5)).toBe('normal');
    expect(classifyIMT(25.0)).toBe('normal');
    expect(classifyIMT(25.04)).toBe('gemuk');
    expect(classifyIMT(27.0)).toBe('gemuk');
    expect(classifyIMT(27.01)).toBe('obesitas');
  });

  it('menghitung seluruh faktor aktivitas TDEE secara tepat', () => {
    const bmr = 1500;
    expect(calculateTDEE(bmr, 'sangat_jarang')).toBeCloseTo(1800, 2);
    expect(calculateTDEE(bmr, 'ringan')).toBeCloseTo(2062.5, 2);
    expect(calculateTDEE(bmr, 'sedang')).toBeCloseTo(2325, 2);
    expect(calculateTDEE(bmr, 'berat')).toBeCloseTo(2587.5, 2);
    expect(calculateTDEE(bmr, 'sangat_berat')).toBeCloseTo(2850, 2);
  });

  it('menyesuaikan kalori tujuan (-500, 0, +500) dengan lantai aman 1000 kkal', () => {
    expect(calculateTargetCalories(2200, 'turun')).toBe(1700);
    expect(calculateTargetCalories(2200, 'jaga')).toBe(2200);
    expect(calculateTargetCalories(2200, 'naik')).toBe(2700);
    expect(calculateTargetCalories(1200, 'turun')).toBe(1000);
  });

  it('menolak input tidak valid (angka negatif, nol, atau di luar rentang wajar)', () => {
    expect(() => calculateIMT(0, 170)).toThrow(RangeError);
    expect(() => calculateIMT(70, -170)).toThrow(RangeError);
    expect(() =>
      calculateNutritionProfile({
        sex: 'pria',
        weightKg: 10, // di bawah 20 kg
        heightCm: 170,
        age: 20,
        activityLevel: 'ringan',
        goal: 'jaga',
      }),
    ).toThrow(RangeError);
    expect(() =>
      calculateNutritionProfile({
        sex: 'wanita',
        weightKg: 55,
        heightCm: 90, // di bawah 100 cm
        age: 20,
        activityLevel: 'ringan',
        goal: 'jaga',
      }),
    ).toThrow(RangeError);
  });
});
