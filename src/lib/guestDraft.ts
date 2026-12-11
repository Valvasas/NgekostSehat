import type { ActivityLevel, NutritionGoal, Sex } from '../types/domain';

export interface GuestCalculatorDraft {
  sex: Sex;
  age: number;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
  goal: NutritionGoal;
  monthlyBudgetIdr: number;
}

const DRAFT_KEY = 'ngekossehat:guest_draft:v1';

export function saveGuestDraft(draft: GuestCalculatorDraft): void {
  try {
    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Abaikan bila sessionStorage tidak tersedia
  }
}

export function loadGuestDraft(): GuestCalculatorDraft | null {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as GuestCalculatorDraft) : null;
  } catch {
    return null;
  }
}
