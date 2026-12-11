import type {
  ActivityLevel,
  ImtCategory,
  NutritionCalculationInput,
  NutritionCalculationResult,
  NutritionGoal,
  Sex,
} from '../types/domain';

/**
 * Faktor pengali aktivitas fisik untuk menghitung TDEE dari BMR.
 * Sumber standar: Harris-Benedict / Mifflin-St Jeor activity multipliers
 * (sesuai opsi profil gizi di desain Figma A3 dan Bagian 6 spesifikasi).
 */
export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sangat_jarang: 1.2, // Sedentari: mayoritas duduk / kerja depan laptop
  ringan: 1.375, // Aktivitas ringan: jalan kaki ke kampus 1–3x seminggu
  sedang: 1.55, // Aktivitas sedang: olahraga ringan/sedang 3–5x seminggu
  berat: 1.725, // Aktivitas berat: olahraga atau kerja fisik 6–7x seminggu
  sangat_berat: 1.9, // Sangat berat: latihan fisik intens harian
};

/**
 * Penyesuaian kalori harian berdasarkan tujuan berat badan (kkal/hari).
 * Asumsi umum klinis: defisit/surplus 500 kkal/hari setara perubahan ~0,5 kg/minggu.
 */
export const GOAL_CALORIE_ADJUSTMENT: Record<NutritionGoal, number> = {
  turun: -500,
  jaga: 0,
  naik: 500,
};

/** Batas minimum kalori harian yang aman agar fungsi tubuh dasar tidak terganggu. */
export const MIN_SAFE_DAILY_CALORIES = 1000;

/**
 * Menghitung Indeks Massa Tubuh (IMT).
 * Rumus resmi Kemenkes RI: IMT = Berat Badan (kg) / (Tinggi Badan (m))^2.
 *
 * @param weightKg Berat badan dalam kilogram (> 0)
 * @param heightCm Tinggi badan dalam sentimeter (> 0)
 */
export function calculateIMT(weightKg: number, heightCm: number): number {
  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    throw new RangeError('Berat badan harus berupa angka positif.');
  }
  if (!Number.isFinite(heightCm) || heightCm <= 0) {
    throw new RangeError('Tinggi badan harus berupa angka positif.');
  }

  const heightMeters = heightCm / 100;
  return weightKg / (heightMeters * heightMeters);
}

/**
 * Mengelompokkan nilai IMT ke 5 kategori Kemenkes RI (interval kontinu tanpa celah desimal):
 * - < 17,0            : Sangat Kurus (kekurangan berat badan tingkat berat)
 * - 17,0 s.d. < 18,5  : Kurus (kekurangan berat badan tingkat ringan)
 * - 18,5 s.d. <= 25,0 : Normal
 * - > 25,0 s.d. <= 27 : Gemuk (kelebihan berat badan tingkat ringan)
 * - > 27,0            : Obesitas (kelebihan berat badan tingkat berat)
 */
export function classifyIMT(imt: number): ImtCategory {
  if (!Number.isFinite(imt) || imt <= 0) {
    throw new RangeError('Nilai IMT harus berupa angka positif.');
  }
  if (imt < 17.0) {
    return 'sangat_kurus';
  }
  if (imt < 18.5) {
    return 'kurus';
  }
  if (imt <= 25.0) {
    return 'normal';
  }
  if (imt <= 27.0) {
    return 'gemuk';
  }
  return 'obesitas';
}

/**
 * Menghitung Basal Metabolic Rate (BMR) dengan persamaan Mifflin-St Jeor (1990):
 * - Pria  : (10 × BB) + (6,25 × TB cm) − (5 × usia) + 5
 * - Wanita: (10 × BB) + (6,25 × TB cm) − (5 × usia) − 161
 */
export function calculateBMR(params: {
  sex: Sex;
  weightKg: number;
  heightCm: number;
  age: number;
}): number {
  const { sex, weightKg, heightCm, age } = params;
  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    throw new RangeError('Berat badan harus berupa angka positif.');
  }
  if (!Number.isFinite(heightCm) || heightCm <= 0) {
    throw new RangeError('Tinggi badan harus berupa angka positif.');
  }
  if (!Number.isFinite(age) || age <= 0) {
    throw new RangeError('Usia harus berupa angka positif.');
  }

  const sexOffset = sex === 'pria' ? 5 : -161;
  return 10 * weightKg + 6.25 * heightCm - 5 * age + sexOffset;
}

/**
 * Menghitung Total Daily Energy Expenditure (TDEE) = BMR × faktor aktivitas.
 */
export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  if (!Number.isFinite(bmr) || bmr <= 0) {
    throw new RangeError('Nilai BMR harus berupa angka positif.');
  }
  return bmr * ACTIVITY_MULTIPLIERS[activityLevel];
}

/**
 * Menghitung target kalori harian berdasarkan TDEE dan tujuan berat badan,
 * dengan batas aman minimum 1.000 kkal/hari.
 */
export function calculateTargetCalories(tdee: number, goal: NutritionGoal): number {
  if (!Number.isFinite(tdee) || tdee <= 0) {
    throw new RangeError('Nilai TDEE harus berupa angka positif.');
  }
  const adjusted = tdee + GOAL_CALORIE_ADJUSTMENT[goal];
  return Math.max(MIN_SAFE_DAILY_CALORIES, adjusted);
}

/**
 * Memvalidasi input profil gizi sesuai batasan wajar (juga dijaga CHECK constraint database):
 * - Tinggi badan: 100–250 cm
 * - Berat badan : 20–300 kg
 * - Usia        : 10–100 tahun
 */
export function validateNutritionInput(input: NutritionCalculationInput): void {
  if (!Number.isFinite(input.heightCm) || input.heightCm < 100 || input.heightCm > 250) {
    throw new RangeError('Tinggi badan harus antara 100 sampai 250 cm.');
  }
  if (!Number.isFinite(input.weightKg) || input.weightKg < 20 || input.weightKg > 300) {
    throw new RangeError('Berat badan harus antara 20 sampai 300 kg.');
  }
  if (!Number.isFinite(input.age) || input.age < 10 || input.age > 100) {
    throw new RangeError('Usia harus antara 10 sampai 100 tahun.');
  }
}

/**
 * Menghitung paket lengkap status gizi pengguna (IMT, kategori Kemenkes, BMR, TDEE, target kalori).
 */
export function calculateNutritionProfile(
  input: NutritionCalculationInput,
): NutritionCalculationResult {
  validateNutritionInput(input);

  const imt = calculateIMT(input.weightKg, input.heightCm);
  const imtCategory = classifyIMT(imt);
  const bmr = calculateBMR({
    sex: input.sex,
    weightKg: input.weightKg,
    heightCm: input.heightCm,
    age: input.age,
  });
  const tdee = calculateTDEE(bmr, input.activityLevel);
  const targetCalories = calculateTargetCalories(tdee, input.goal);

  return {
    imt,
    imtCategory,
    bmr,
    tdee,
    targetCalories,
  };
}
