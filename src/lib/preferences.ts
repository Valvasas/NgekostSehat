import { safeStorageGet, safeStorageSet } from './storage';
import type { DietaryRestriction, KostEquipment, KostPreferences } from '../types/domain';

const PREFS_KEY_PREFIX = 'ngekossehat:kost_prefs:v1:';

export const DEFAULT_KOST_PREFERENCES: KostPreferences = {
  equipment: 'semua_alat',
  restrictions: [],
};

export const KOST_EQUIPMENT_OPTIONS: Array<{
  key: KostEquipment;
  label: string;
  hint: string;
}> = [
  { key: 'semua_alat', label: 'Semua alat', hint: 'Ada kompor / dapur kost' },
  { key: 'rice_cooker', label: 'Cuma Rice Cooker', hint: 'Kukus, rebus, atau beli jadi' },
  { key: 'panci_listrik', label: 'Panci Listrik', hint: 'Rebus, sup, tumis 1 panci' },
  { key: 'tanpa_masak', label: 'Tanpa Alat', hint: 'Khusus beli jadi / praktis' },
];

export const DIETARY_RESTRICTION_OPTIONS: Array<{
  key: DietaryRestriction;
  label: string;
}> = [
  { key: 'tanpa_pedas', label: 'Tanpa Pedas' },
  { key: 'tanpa_seafood', label: 'Tanpa Seafood' },
  { key: 'ramah_maag', label: 'Ramah Maag' },
];

const VALID_EQUIPMENT = new Set<KostEquipment>([
  'semua_alat',
  'rice_cooker',
  'panci_listrik',
  'tanpa_masak',
]);

const VALID_RESTRICTIONS = new Set<DietaryRestriction>([
  'tanpa_pedas',
  'tanpa_seafood',
  'ramah_maag',
]);

export function getKostPreferences(userId = 'default'): KostPreferences {
  try {
    const raw = safeStorageGet(`${PREFS_KEY_PREFIX}${userId}`, 'local');
    if (!raw) {
      return { ...DEFAULT_KOST_PREFERENCES, restrictions: [] };
    }
    const parsed = JSON.parse(raw) as Partial<KostPreferences>;
    const equipment =
      parsed.equipment && VALID_EQUIPMENT.has(parsed.equipment)
        ? parsed.equipment
        : DEFAULT_KOST_PREFERENCES.equipment;
    const restrictions = Array.isArray(parsed.restrictions)
      ? parsed.restrictions.filter((r): r is DietaryRestriction => VALID_RESTRICTIONS.has(r))
      : [];
    return { equipment, restrictions };
  } catch {
    return { ...DEFAULT_KOST_PREFERENCES, restrictions: [] };
  }
}

export function saveKostPreferences(prefs: KostPreferences, userId = 'default'): KostPreferences {
  const normalized: KostPreferences = {
    equipment: VALID_EQUIPMENT.has(prefs.equipment) ? prefs.equipment : 'semua_alat',
    restrictions: Array.from(new Set(prefs.restrictions.filter((r) => VALID_RESTRICTIONS.has(r)))),
  };
  try {
    safeStorageSet(`${PREFS_KEY_PREFIX}${userId}`, JSON.stringify(normalized), 'local');
  } catch {
    // Abaikan kuota storage penuh
  }
  return normalized;
}
