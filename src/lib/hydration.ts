import { toLocalISODate } from './format';
import { safeStorageGet, safeStorageSet } from './storage';

const HYDRATION_KEY = 'ngekossehat:hydration:v1';
export const DAILY_WATER_TARGET = 8;

type HydrationMap = Record<string, number>;

function readMap(): HydrationMap {
  const raw = safeStorageGet(HYDRATION_KEY, 'local');
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as HydrationMap) : {};
  } catch {
    return {};
  }
}

export function getWaterCups(dateStr = toLocalISODate()): number {
  const val = readMap()[dateStr];
  if (typeof val !== 'number' || !Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(12, Math.round(val)));
}

export function setWaterCups(cups: number, dateStr = toLocalISODate()): number {
  const clamped = Math.max(0, Math.min(12, Math.round(cups)));
  const map = readMap();
  map[dateStr] = clamped;
  safeStorageSet(HYDRATION_KEY, JSON.stringify(map), 'local');
  return clamped;
}
