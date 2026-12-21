import { getSupabaseClient, toFriendlyErrorMessage } from '../lib/supabase';
import type { Database } from '../types/db';
import type { ApiResult, FoodPriceItem } from '../types/domain';
import { getLocalFoodPrices } from './localStore';

type FoodPriceRow = Database['public']['Tables']['food_prices']['Row'];

function mapFoodPriceRow(row: FoodPriceRow): FoodPriceItem {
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

/**
 * Mengambil daftar patokan harga bahan pangan pokok (mis. Kab. Indramayu).
 */
export async function fetchFoodPrices(cityId?: string): Promise<ApiResult<FoodPriceItem[]>> {
  const client = getSupabaseClient();
  if (!client) {
    return { data: getLocalFoodPrices(cityId), error: null };
  }

  try {
    let query = client
      .from('food_prices')
      .select(
        'id, city_id, commodity, category, unit, price_idr, portion_amount, portion_price_idr, market_source, reference_note, updated_at',
      )
      .order('commodity', { ascending: true });

    if (cityId) {
      query = query.eq('city_id', cityId);
    }

    const { data, error } = await query;
    if (error) {
      return {
        data: getLocalFoodPrices(cityId),
        error: toFriendlyErrorMessage(error),
        fromCache: true,
      };
    }

    return { data: (data ?? []).map(mapFoodPriceRow), error: null };
  } catch (err) {
    return {
      data: getLocalFoodPrices(cityId),
      error: toFriendlyErrorMessage(err),
      fromCache: true,
    };
  }
}
