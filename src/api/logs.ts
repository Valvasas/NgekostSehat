import { COPY } from '../content/copy';
import { getSupabaseClient, toFriendlyErrorMessage } from '../lib/supabase';
import type { Database } from '../types/db';
import type { ApiResult, MealLog, MealType } from '../types/domain';
import { deleteLocalLog, getLocalLogs, getLocalUser, upsertLocalLog } from './localStore';

type LogRow = Database['public']['Tables']['user_logs']['Row'];
type LogInsert = Database['public']['Tables']['user_logs']['Insert'];

function mapLogRow(row: LogRow): MealLog {
  return {
    id: row.id,
    userId: row.user_id,
    logDate: row.log_date,
    mealType: row.meal_type,
    menuId: row.menu_id,
    priceIdr: row.price_idr,
    kcal: row.kcal,
    createdAt: row.created_at,
  };
}

/**
 * Mengambil catatan makan pribadi milik user dalam rentang tanggal tertentu (`YYYY-MM-DD`).
 */
export async function fetchMyMealLogs(
  startDate: string,
  endDate: string,
): Promise<ApiResult<MealLog[]>> {
  const client = getSupabaseClient();
  if (!client) {
    const localUser = getLocalUser();
    if (!localUser) {
      return { data: [], error: null };
    }
    return { data: getLocalLogs(localUser.id, startDate, endDate), error: null };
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
      .from('user_logs')
      .select('id, user_id, log_date, meal_type, menu_id, price_idr, kcal, created_at')
      .eq('user_id', user.id)
      .gte('log_date', startDate)
      .lte('log_date', endDate)
      .order('log_date', { ascending: false });

    if (error) {
      return { data: null, error: toFriendlyErrorMessage(error) };
    }

    return { data: (data ?? []).map(mapLogRow), error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export interface SaveMealLogInput {
  logDate: string;
  mealType: MealType;
  menuId: string | null;
  priceIdr: number;
  kcal: number;
}

/**
 * Mencatat (atau memperbarui bila slot tanggal tersebut sudah tercatat) satu piring makan user.
 */
export async function upsertMyMealLog(input: SaveMealLogInput): Promise<ApiResult<MealLog>> {
  const client = getSupabaseClient();
  if (!client) {
    const localUser = getLocalUser();
    if (!localUser) {
      return { data: null, error: COPY.errors.authRequired };
    }
    return { data: upsertLocalLog(localUser.id, input), error: null };
  }

  try {
    const {
      data: { user },
      error: authErr,
    } = await client.auth.getUser();
    if (authErr || !user) {
      return { data: null, error: COPY.errors.authRequired };
    }

    const payload: LogInsert = {
      user_id: user.id,
      log_date: input.logDate,
      meal_type: input.mealType,
      menu_id: input.menuId,
      price_idr: Math.round(input.priceIdr),
      kcal: Math.round(input.kcal),
    };

    const { data, error } = await client
      .from('user_logs')
      .upsert(payload, { onConflict: 'user_id,log_date,meal_type' })
      .select('id, user_id, log_date, meal_type, menu_id, price_idr, kcal, created_at')
      .single();

    if (error) {
      return { data: null, error: toFriendlyErrorMessage(error) };
    }

    return { data: mapLogRow(data), error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

/**
 * Menghapus satu catatan makan milik user (untuk tombol `Batal` di snackbar toast).
 */
export async function deleteMyMealLog(logId: string): Promise<ApiResult<null>> {
  const client = getSupabaseClient();
  if (!client) {
    const localUser = getLocalUser();
    if (!localUser) {
      return { data: null, error: COPY.errors.authRequired };
    }
    deleteLocalLog(localUser.id, logId);
    return { data: null, error: null };
  }

  try {
    const { error } = await client.from('user_logs').delete().eq('id', logId);
    if (error) {
      return { data: null, error: toFriendlyErrorMessage(error) };
    }
    return { data: null, error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}
