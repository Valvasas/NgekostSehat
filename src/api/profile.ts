import { COPY } from '../content/copy';
import { getSupabaseClient, toFriendlyErrorMessage } from '../lib/supabase';
import type { Database } from '../types/db';
import type { ApiResult, UserProfile } from '../types/domain';
import { getLocalProfile, getLocalUser, saveLocalProfile } from './localStore';

type ProfileRow = Database['public']['Tables']['profiles']['Row'];
type ProfileInsert = Database['public']['Tables']['profiles']['Insert'];

function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    displayName: row.display_name,
    role: row.role,
    sex: row.sex,
    age: row.age,
    heightCm: Number(row.height_cm),
    weightKg: Number(row.weight_kg),
    activityLevel: row.activity_level,
    goal: row.goal,
    monthlyBudgetIdr: row.monthly_budget_idr,
    cityId: row.city_id ?? '',
    updatedAt: row.updated_at,
  };
}

/**
 * Mengambil profil gizi pribadi milik user aktif (Supabase RLS atau localStore saat mode lokal).
 */
export async function fetchMyProfile(): Promise<ApiResult<UserProfile | null>> {
  const client = getSupabaseClient();
  if (!client) {
    const localUser = getLocalUser();
    if (!localUser) {
      return { data: null, error: null };
    }
    return { data: getLocalProfile(localUser.id), error: null };
  }

  try {
    const {
      data: { user },
      error: authErr,
    } = await client.auth.getUser();
    if (authErr || !user) {
      return { data: null, error: COPY.errors.authRequired };
    }

    const { data, error } = await client
      .from('profiles')
      .select(
        'id, display_name, role, sex, age, height_cm, weight_kg, activity_level, goal, monthly_budget_idr, city_id, updated_at',
      )
      .eq('id', user.id)
      .maybeSingle();

    if (error) {
      return { data: null, error: toFriendlyErrorMessage(error) };
    }

    return { data: data ? mapProfileRow(data) : null, error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export type SaveProfileInput = Omit<UserProfile, 'id' | 'updatedAt'>;

/**
 * Menyimpan atau memperbarui profil gizi pribadi user yang sedang aktif.
 */
export async function upsertMyProfile(input: SaveProfileInput): Promise<ApiResult<UserProfile>> {
  const client = getSupabaseClient();
  if (!client) {
    const localUser = getLocalUser();
    if (!localUser) {
      return { data: null, error: COPY.errors.authRequired };
    }
    const saved = saveLocalProfile(localUser.id, input);
    return { data: saved, error: null };
  }

  try {
    const {
      data: { user },
      error: authErr,
    } = await client.auth.getUser();
    if (authErr || !user) {
      return { data: null, error: COPY.errors.authRequired };
    }

    const payload: ProfileInsert = {
      id: user.id,
      display_name: input.displayName.trim(),
      sex: input.sex,
      age: Math.round(input.age),
      height_cm: input.heightCm,
      weight_kg: input.weightKg,
      activity_level: input.activityLevel,
      goal: input.goal,
      monthly_budget_idr: Math.round(input.monthlyBudgetIdr),
      city_id: input.cityId || null,
    };

    const { data, error } = await client
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
      .select(
        'id, display_name, role, sex, age, height_cm, weight_kg, activity_level, goal, monthly_budget_idr, city_id, updated_at',
      )
      .single();

    if (error) {
      return { data: null, error: toFriendlyErrorMessage(error) };
    }

    return { data: mapProfileRow(data), error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}
