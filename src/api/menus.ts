import { getSupabaseClient, toFriendlyErrorMessage } from '../lib/supabase';
import type { Database } from '../types/db';
import type { ApiResult, City, MenuIngredient, MenuItem } from '../types/domain';
import { getLocalMenus, SAMPLE_CITIES } from './localStore';

const CACHE_KEY_CITIES = 'ngekossehat:cache:cities:v1';
const CACHE_KEY_MENUS_PREFIX = 'ngekossehat:cache:menus:v1:';

type CityRow = Database['public']['Tables']['cities']['Row'];
type MenuRow = Database['public']['Tables']['menus']['Row'];

function saveCache<T>(key: string, data: T): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Abaikan kuota penyimpanan penuh
  }
}

function readCache<T>(key: string): T | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function mapCityRow(row: CityRow): City {
  return {
    id: row.id,
    name: row.name,
    province: row.province,
    priceIndex: Number(row.price_index),
  };
}

function parseIngredients(raw: unknown): MenuIngredient[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item) => ({
      name: String(item.name ?? ''),
      amount: String(item.amount ?? ''),
      estimatedPriceIdr: Number(item.estimatedPriceIdr ?? 0),
    }));
}

function parseSteps(raw: unknown): string[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.map((step) => String(step));
}

function mapMenuRow(row: MenuRow): MenuItem {
  return {
    id: row.id,
    cityId: row.city_id,
    name: row.name,
    mealType: row.meal_type,
    priceIdr: row.price_idr,
    kcal: row.kcal,
    proteinG: Number(row.protein_g),
    carbsG: Number(row.carbs_g),
    fatG: Number(row.fat_g),
    ingredients: parseIngredients(row.ingredients),
    steps: parseSteps(row.steps),
    tags: Array.isArray(row.tags) ? row.tags : [],
    isInstantNoodle: Boolean(row.is_instant_noodle),
    verified: Boolean(row.verified),
    source: row.source,
  };
}

/**
 * Mengambil daftar kota yang didukung beserta faktor indeks harga lokalnya.
 * Bila Supabase belum dikonfigurasi, otomatis memakai katalog lokal.
 */
export async function fetchCities(): Promise<ApiResult<City[]>> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      data: [...SAMPLE_CITIES].sort((a, b) => a.name.localeCompare(b.name)),
      error: null,
      fromCache: false,
    };
  }

  try {
    const { data, error } = await client
      .from('cities')
      .select('id, name, province, price_index')
      .order('name', { ascending: true });

    if (error) {
      const cached = readCache<City[]>(CACHE_KEY_CITIES);
      if (cached) {
        return { data: cached, error: toFriendlyErrorMessage(error), fromCache: true };
      }
      return { data: null, error: toFriendlyErrorMessage(error) };
    }

    const mapped = (data ?? []).map(mapCityRow);
    saveCache(CACHE_KEY_CITIES, mapped);
    return { data: mapped, error: null, fromCache: false };
  } catch (err) {
    const cached = readCache<City[]>(CACHE_KEY_CITIES);
    if (cached) {
      return { data: cached, error: toFriendlyErrorMessage(err), fromCache: true };
    }
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

/**
 * Mengambil daftar menu untuk satu kota.
 * Jika kota belum memiliki menu khusus sendiri (mis. Bandung/Jakarta), mengambil katalog dasar
 * agar penyesuaian harga via `priceIndex` tetap berjalan lancar.
 */
export async function fetchMenusByCity(cityId: string): Promise<ApiResult<MenuItem[]>> {
  const cacheKey = `${CACHE_KEY_MENUS_PREFIX}${cityId}`;
  const client = getSupabaseClient();

  if (!client) {
    return { data: getLocalMenus(), error: null, fromCache: false };
  }

  try {
    const { data, error } = await client
      .from('menus')
      .select(
        'id, city_id, name, meal_type, price_idr, kcal, protein_g, carbs_g, fat_g, ingredients, steps, tags, is_instant_noodle, verified, source',
      )
      .eq('city_id', cityId)
      .order('price_idr', { ascending: true });

    if (error) {
      const cached = readCache<MenuItem[]>(cacheKey);
      if (cached) {
        return { data: cached, error: toFriendlyErrorMessage(error), fromCache: true };
      }
      return { data: null, error: toFriendlyErrorMessage(error) };
    }

    let mapped = (data ?? []).map(mapMenuRow);
    if (mapped.length === 0) {
      const { data: fallbackRows } = await client
        .from('menus')
        .select(
          'id, city_id, name, meal_type, price_idr, kcal, protein_g, carbs_g, fat_g, ingredients, steps, tags, is_instant_noodle, verified, source',
        )
        .order('price_idr', { ascending: true });
      mapped = (fallbackRows ?? []).map(mapMenuRow);
    }

    saveCache(cacheKey, mapped);
    return { data: mapped, error: null, fromCache: false };
  } catch (err) {
    const cached = readCache<MenuItem[]>(cacheKey);
    if (cached) {
      return { data: cached, error: toFriendlyErrorMessage(err), fromCache: true };
    }
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}
