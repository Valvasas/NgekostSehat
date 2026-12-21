import type { ActivityLevel, NutritionGoal, Sex } from '../types/domain';
import { safeStorageGet, safeStorageRemove, safeStorageSet } from './storage';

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
  safeStorageSet(DRAFT_KEY, JSON.stringify(draft), 'session');
}

export function loadGuestDraft(): GuestCalculatorDraft | null {
  try {
    const raw = safeStorageGet(DRAFT_KEY, 'session');
    return raw ? (JSON.parse(raw) as GuestCalculatorDraft) : null;
  } catch {
    return null;
  }
}

export function clearGuestDraft(): void {
  safeStorageRemove(DRAFT_KEY, 'session');
}
