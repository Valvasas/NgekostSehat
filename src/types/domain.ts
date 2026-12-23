/**
 * Tipe domain inti NgekosSehat yang dipakai bersama di lapisan
 * services/, api/, components/, dan pages/.
 */

export type UserRole = 'user' | 'admin';

export type Sex = 'pria' | 'wanita';

export type ActivityLevel = 'sangat_jarang' | 'ringan' | 'sedang' | 'berat' | 'sangat_berat';

export type NutritionGoal = 'turun' | 'jaga' | 'naik';

export type ImtCategory = 'sangat_kurus' | 'kurus' | 'normal' | 'gemuk' | 'obesitas';

export type MealType = 'sarapan' | 'siang' | 'malam' | 'camilan';

export type PlanSlotType = 'sarapan' | 'siang' | 'malam';

export type CookingModePreference = 'campur' | 'masak_sendiri' | 'beli_jadi';

export type PlaceType = 'warung' | 'pasar' | 'toko';

export type PlaceStatus = 'pending' | 'approved';

export type FoodCommodityCategory = 'pokok' | 'protein' | 'sayur' | 'bumbu';

export interface City {
  id: string;
  name: string;
  province: string;
  priceIndex: number;
}

export interface FoodPriceItem {
  id: string;
  cityId: string;
  commodity: string;
  category: FoodCommodityCategory;
  unit: string;
  priceIdr: number;
  portionAmount: string;
  portionPriceIdr: number;
  marketSource: string;
  referenceNote: string;
  updatedAt?: string;
}

export interface MenuIngredient {
  name: string;
  amount: string;
  estimatedPriceIdr: number;
}

export interface MenuItem {
  id: string;
  cityId: string;
  name: string;
  mealType: MealType;
  priceIdr: number;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  ingredients: MenuIngredient[];
  steps: string[];
  tags: string[];
  isInstantNoodle: boolean;
  verified: boolean;
  source: string;
}

export interface UserProfile {
  id: string;
  displayName: string;
  role?: UserRole;
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: NutritionGoal;
  monthlyBudgetIdr: number;
  cityId: string;
  updatedAt?: string;
}

export interface MealLog {
  id: string;
  userId: string;
  logDate: string; // Format YYYY-MM-DD
  mealType: MealType;
  menuId: string | null;
  priceIdr: number;
  kcal: number;
  createdAt?: string;
}

export interface Place {
  id: string;
  cityId: string;
  name: string;
  type: PlaceType;
  address: string;
  lat: number | null;
  lng: number | null;
  priceRange: string;
  submittedBy: string | null;
  status: PlaceStatus;
}

export interface NutritionCalculationInput {
  sex: Sex;
  weightKg: number;
  heightCm: number;
  age: number;
  activityLevel: ActivityLevel;
  goal: NutritionGoal;
}

export interface NutritionCalculationResult {
  imt: number;
  imtCategory: ImtCategory;
  bmr: number;
  tdee: number;
  targetCalories: number;
}

export interface SlotBreakdown {
  sarapan: number;
  siang: number;
  malam: number;
}

export interface PlannedMenuSlot {
  slot: PlanSlotType;
  allocatedBudgetIdr: number;
  targetCalories: number;
  effectivePriceIdr: number;
  menu: MenuItem;
}

export type DailyPlanResult =
  | {
      status: 'ok';
      slots: {
        sarapan: PlannedMenuSlot;
        siang: PlannedMenuSlot;
        malam: PlannedMenuSlot;
      };
      totalPriceIdr: number;
      remainingBudgetIdr: number;
      totalKcal: number;
      totalProteinG: number;
    }
  | {
      status: 'budget_too_low';
      kekurangan: number;
      missingSlots: PlanSlotType[];
      minimumDailyBudgetIdr: number;
    }
  | {
      status: 'no_menu_available';
      emptySlots: PlanSlotType[];
    }
  | {
      status: 'invalid_input';
      message: string;
    };

export type KostEquipment = 'semua_alat' | 'rice_cooker' | 'panci_listrik' | 'tanpa_masak';

export type DietaryRestriction = 'tanpa_pedas' | 'tanpa_seafood' | 'ramah_maag';

export interface KostPreferences {
  equipment: KostEquipment;
  restrictions: DietaryRestriction[];
}

export interface IsiPiringkuScore {
  score: number; // 0..100
  grade: 'Sangat Seimbang' | 'Cukup Seimbang' | 'Perlu Sayur/Protein';
  tone: 'emerald' | 'amber' | 'red';
  macroSharePct: {
    carbsPct: number;
    proteinPct: number;
    fatPct: number;
  };
  hasVegetableSource: boolean;
  vegSlotsCount: number; // 0..3
  targetProteinG: number;
  proteinAdequacyPct: number;
  summaryTip: string;
}

export type PriceReportStatus = 'pending' | 'approved' | 'rejected';

export interface FoodPriceReport {
  id: string;
  foodPriceId: string;
  commodity: string;
  unit: string;
  oldPriceIdr: number;
  reportedPriceIdr: number;
  marketSource: string;
  reporterName: string;
  note: string;
  status: PriceReportStatus;
  createdAt: string;
}

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
  fromCache?: boolean;
}
