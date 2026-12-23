import { COPY } from '../content/copy';
import { getSupabaseClient, toFriendlyErrorMessage } from '../lib/supabase';
import type { Database } from '../types/db';
import type {
  ApiResult,
  FoodCommodityCategory,
  FoodPriceItem,
  FoodPriceReport,
  MenuItem,
  Place,
  PlaceStatus,
  PlaceType,
} from '../types/domain';
import { getCurrentUser } from './auth';
import {
  addLocalPlace,
  deleteLocalFoodPrice,
  deleteLocalMenu,
  deleteLocalPlace,
  getLocalAllPlaces,
  getLocalMenus,
  getLocalPriceReports,
  moderateLocalPriceReport,
  resetLocalDemoWorkspace,
  toggleLocalMenuVerified,
  upsertLocalFoodPriceWithCalibration,
  upsertLocalMenu,
  updateLocalPlaceStatus,
} from './localStore';

type PlaceRow = Database['public']['Tables']['places']['Row'];
type FoodPriceRow = Database['public']['Tables']['food_prices']['Row'];
type MenuRow = Database['public']['Tables']['menus']['Row'];

function parseIngredients(raw: unknown): MenuItem['ingredients'] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
    .map((item) => ({
      name: String(item.name ?? ''),
      amount: String(item.amount ?? ''),
      estimatedPriceIdr: Number(item.estimatedPriceIdr ?? 0),
    }));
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
    steps: Array.isArray(row.steps) ? row.steps.map((s) => String(s)) : [],
    tags: Array.isArray(row.tags) ? row.tags : [],
    isInstantNoodle: Boolean(row.is_instant_noodle),
    verified: Boolean(row.verified),
    source: row.source,
  };
}

function mapPlace(row: PlaceRow): Place {
  return {
    id: row.id,
    cityId: row.city_id,
    name: row.name,
    type: row.type,
    address: row.address,
    lat: row.lat,
    lng: row.lng,
    priceRange: row.price_range,
    submittedBy: row.submitted_by,
    status: row.status,
  };
}

function mapFoodPrice(row: FoodPriceRow): FoodPriceItem {
  return {
    id: row.id,
    cityId: row.city_id,
    commodity: row.commodity,
    category: row.category,
    unit: row.unit,
    priceIdr: row.price_idr,
    portionAmount: row.portion_amount,
    portionPriceIdr: row.portion_price_idr,
    marketSource: row.market_source,
    referenceNote: row.reference_note,
    updatedAt: row.updated_at,
  };
}

async function ensureAdmin(): Promise<{ ok: true; userId: string } | { ok: false; error: string }> {
  const session = await getCurrentUser();
  if (!session.data) {
    return { ok: false, error: COPY.errors.authRequired };
  }
  if (session.data.role !== 'admin') {
    return { ok: false, error: 'Akses ini khusus akun Admin Verifikator.' };
  }
  return { ok: true, userId: session.data.id };
}

export async function fetchPendingPlacesCount(): Promise<number> {
  const client = getSupabaseClient();
  if (!client) {
    return getLocalAllPlaces().filter((p) => p.status === 'pending').length;
  }
  try {
    const { count } = await client
      .from('places')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending');
    return count ?? 0;
  } catch {
    return 0;
  }
}

export async function fetchPendingModerationCount(): Promise<number> {
  const pendingPlaces = await fetchPendingPlacesCount();
  const pendingReports = getLocalPriceReports('pending').length;
  return pendingPlaces + pendingReports;
}

export async function fetchAllPlacesForAdmin(): Promise<ApiResult<Place[]>> {
  const check = await ensureAdmin();
  if (!check.ok) return { data: null, error: check.error };

  const client = getSupabaseClient();
  if (!client) {
    return { data: getLocalAllPlaces(), error: null };
  }

  try {
    const { data, error } = await client
      .from('places')
      .select('id, city_id, name, type, address, lat, lng, price_range, submitted_by, status')
      .order('status', { ascending: false })
      .order('name', { ascending: true });
    if (error) return { data: null, error: toFriendlyErrorMessage(error) };
    return { data: (data ?? []).map(mapPlace), error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function setPlaceStatusAsAdmin(
  placeId: string,
  status: PlaceStatus,
): Promise<ApiResult<Place>> {
  const check = await ensureAdmin();
  if (!check.ok) return { data: null, error: check.error };

  const client = getSupabaseClient();
  if (!client) {
    const updated = updateLocalPlaceStatus(placeId, status);
    return updated
      ? { data: updated, error: null }
      : { data: null, error: 'Lokasi tidak ditemukan.' };
  }

  try {
    const { data, error } = await client
      .from('places')
      .update({ status })
      .eq('id', placeId)
      .select('id, city_id, name, type, address, lat, lng, price_range, submitted_by, status')
      .single();
    if (error) return { data: null, error: toFriendlyErrorMessage(error) };
    return { data: mapPlace(data), error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function createVerifiedPlaceAsAdmin(input: {
  cityId: string;
  name: string;
  type: PlaceType;
  address: string;
  priceRange: string;
}): Promise<ApiResult<Place>> {
  const check = await ensureAdmin();
  if (!check.ok) return { data: null, error: check.error };

  const client = getSupabaseClient();
  if (!client) {
    const created = addLocalPlace(check.userId, { ...input, status: 'approved' });
    return { data: created, error: null };
  }

  try {
    const { data: inserted, error: insErr } = await client
      .from('places')
      .insert({
        city_id: input.cityId,
        name: input.name.trim(),
        type: input.type,
        address: input.address.trim(),
        price_range: input.priceRange.trim(),
        submitted_by: check.userId,
        status: 'pending',
      })
      .select('id')
      .single();
    if (insErr) return { data: null, error: toFriendlyErrorMessage(insErr) };

    return setPlaceStatusAsAdmin(inserted.id, 'approved');
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function deletePlaceAsAdmin(placeId: string): Promise<ApiResult<null>> {
  const check = await ensureAdmin();
  if (!check.ok) return { data: null, error: check.error };

  const client = getSupabaseClient();
  if (!client) {
    deleteLocalPlace(placeId);
    return { data: null, error: null };
  }

  try {
    const { error } = await client.from('places').delete().eq('id', placeId);
    if (error) return { data: null, error: toFriendlyErrorMessage(error) };
    return { data: null, error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function saveFoodPriceWithCalibrationAsAdmin(input: {
  id?: string;
  cityId: string;
  commodity: string;
  category: FoodCommodityCategory;
  unit: string;
  priceIdr: number;
  portionAmount: string;
  portionPriceIdr: number;
  marketSource: string;
  referenceNote: string;
}): Promise<ApiResult<{ item: FoodPriceItem; affectedMenuCount: number }>> {
  const check = await ensureAdmin();
  if (!check.ok) return { data: null, error: check.error };

  const client = getSupabaseClient();
  if (!client) {
    return { data: upsertLocalFoodPriceWithCalibration(input), error: null };
  }

  try {
    const payload = {
      ...(input.id ? { id: input.id } : {}),
      city_id: input.cityId,
      commodity: input.commodity.trim(),
      category: input.category,
      unit: input.unit.trim(),
      price_idr: Math.round(input.priceIdr),
      portion_amount: input.portionAmount.trim(),
      portion_price_idr: Math.round(input.portionPriceIdr),
      market_source: input.marketSource.trim(),
      reference_note: input.referenceNote.trim(),
    };
    const { data, error } = await client
      .from('food_prices')
      .upsert(payload, { onConflict: 'id' })
      .select(
        'id, city_id, commodity, category, unit, price_idr, portion_amount, portion_price_idr, market_source, reference_note, updated_at',
      )
      .single();
    if (error) return { data: null, error: toFriendlyErrorMessage(error) };
    return { data: { item: mapFoodPrice(data), affectedMenuCount: 0 }, error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function saveFoodPriceAsAdmin(input: {
  id?: string;
  cityId: string;
  commodity: string;
  category: FoodCommodityCategory;
  unit: string;
  priceIdr: number;
  portionAmount: string;
  portionPriceIdr: number;
  marketSource: string;
  referenceNote: string;
}): Promise<ApiResult<FoodPriceItem>> {
  const res = await saveFoodPriceWithCalibrationAsAdmin(input);
  if (res.error || !res.data) {
    return { data: null, error: res.error };
  }
  return { data: res.data.item, error: null };
}

export async function fetchPriceReportsForAdmin(): Promise<ApiResult<FoodPriceReport[]>> {
  const check = await ensureAdmin();
  if (!check.ok) return { data: null, error: check.error };
  return { data: getLocalPriceReports(), error: null };
}

export async function moderatePriceReportAsAdmin(
  reportId: string,
  decision: 'approved' | 'rejected',
): Promise<ApiResult<{ report: FoodPriceReport; affectedMenuCount: number }>> {
  const check = await ensureAdmin();
  if (!check.ok) return { data: null, error: check.error };
  const result = moderateLocalPriceReport(reportId, decision);
  if (!result) {
    return { data: null, error: 'Laporan harga tidak ditemukan.' };
  }
  return { data: result, error: null };
}

export async function deleteFoodPriceAsAdmin(itemId: string): Promise<ApiResult<null>> {
  const check = await ensureAdmin();
  if (!check.ok) return { data: null, error: check.error };

  const client = getSupabaseClient();
  if (!client) {
    deleteLocalFoodPrice(itemId);
    return { data: null, error: null };
  }

  try {
    const { error } = await client.from('food_prices').delete().eq('id', itemId);
    if (error) return { data: null, error: toFriendlyErrorMessage(error) };
    return { data: null, error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function fetchAllMenusForAdmin(): Promise<ApiResult<MenuItem[]>> {
  const check = await ensureAdmin();
  if (!check.ok) return { data: null, error: check.error };

  const client = getSupabaseClient();
  if (!client) {
    return { data: getLocalMenus(), error: null };
  }

  try {
    const { data, error } = await client
      .from('menus')
      .select(
        'id, city_id, name, meal_type, price_idr, kcal, protein_g, carbs_g, fat_g, ingredients, steps, tags, is_instant_noodle, verified, source',
      )
      .order('meal_type', { ascending: true })
      .order('price_idr', { ascending: true });
    if (error) return { data: null, error: toFriendlyErrorMessage(error) };
    return {
      data: (data ?? []).map(mapMenuRow),
      error: null,
    };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function toggleMenuVerifiedAsAdmin(
  menuId: string,
  verified: boolean,
): Promise<ApiResult<MenuItem>> {
  const check = await ensureAdmin();
  if (!check.ok) return { data: null, error: check.error };

  const client = getSupabaseClient();
  if (!client) {
    const updated = toggleLocalMenuVerified(menuId, verified);
    return updated
      ? { data: updated, error: null }
      : { data: null, error: 'Menu tidak ditemukan.' };
  }

  try {
    const { data, error } = await client
      .from('menus')
      .update({
        verified,
        source: verified ? 'verifikasi_admin_indramayu_2026' : 'sample',
      })
      .eq('id', menuId)
      .select(
        'id, city_id, name, meal_type, price_idr, kcal, protein_g, carbs_g, fat_g, ingredients, steps, tags, is_instant_noodle, verified, source',
      )
      .single();
    if (error) return { data: null, error: toFriendlyErrorMessage(error) };
    return { data: mapMenuRow(data), error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function saveMenuAsAdmin(
  input: Omit<MenuItem, 'id'> & { id?: string },
): Promise<ApiResult<MenuItem>> {
  const check = await ensureAdmin();
  if (!check.ok) return { data: null, error: check.error };

  const client = getSupabaseClient();
  if (!client) {
    return { data: upsertLocalMenu(input), error: null };
  }

  try {
    const payload = {
      ...(input.id ? { id: input.id } : {}),
      city_id: input.cityId,
      name: input.name.trim(),
      meal_type: input.mealType,
      price_idr: Math.round(input.priceIdr),
      kcal: Math.round(input.kcal),
      protein_g: input.proteinG,
      carbs_g: input.carbsG,
      fat_g: input.fatG,
      ingredients: input.ingredients.map((i) => ({
        name: i.name,
        amount: i.amount,
        estimatedPriceIdr: i.estimatedPriceIdr,
      })),
      steps: input.steps,
      tags: input.tags,
      is_instant_noodle: input.isInstantNoodle,
      verified: input.verified,
      source: input.source,
    };
    const { data, error } = await client
      .from('menus')
      .upsert(payload, { onConflict: 'id' })
      .select(
        'id, city_id, name, meal_type, price_idr, kcal, protein_g, carbs_g, fat_g, ingredients, steps, tags, is_instant_noodle, verified, source',
      )
      .single();
    if (error) return { data: null, error: toFriendlyErrorMessage(error) };
    return { data: mapMenuRow(data), error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function deleteMenuAsAdmin(menuId: string): Promise<ApiResult<null>> {
  const check = await ensureAdmin();
  if (!check.ok) return { data: null, error: check.error };

  const client = getSupabaseClient();
  if (!client) {
    deleteLocalMenu(menuId);
    return { data: null, error: null };
  }

  try {
    const { error } = await client.from('menus').delete().eq('id', menuId);
    if (error) return { data: null, error: toFriendlyErrorMessage(error) };
    return { data: null, error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export function resetDemoWorkspaceAsAdmin(): void {
  resetLocalDemoWorkspace();
}
