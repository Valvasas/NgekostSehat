import { getSupabaseClient, toFriendlyErrorMessage } from '../lib/supabase';
import type { Database } from '../types/db';
import type { ApiResult, FoodPriceItem, FoodPriceReport } from '../types/domain';
import { getCurrentUser } from './auth';
import { addLocalPriceReport, getLocalFoodPrices } from './localStore';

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

/**
 * Mengirim laporan perubahan harga pasar dari mahasiswa ke antrean verifikasi Admin.
 * Pada mode demo lokal (tanpa Supabase), tersimpan di penyimpanan perangkat agar alur
 * crowdsourcing -> moderasi -> kalibrasi menu otomatis langsung bisa didemokan.
 */
export async function submitFoodPriceReport(input: {
  foodPriceId: string;
  reportedPriceIdr: number;
  marketSource: string;
  reporterName?: string;
  note?: string;
}): Promise<ApiResult<FoodPriceReport>> {
  if (!Number.isFinite(input.reportedPriceIdr) || input.reportedPriceIdr <= 0) {
    return { data: null, error: 'Masukkan harga pantauan yang valid (> Rp0).' };
  }

  const userRes = await getCurrentUser();
  const reporterName =
    input.reporterName?.trim() || userRes.data?.displayName || userRes.data?.email || 'Mahasiswa';

  const created = addLocalPriceReport({
    foodPriceId: input.foodPriceId,
    reportedPriceIdr: input.reportedPriceIdr,
    marketSource: input.marketSource,
    reporterName,
    note: input.note ?? '',
  });

  if (!created) {
    return { data: null, error: 'Komoditas tidak ditemukan atau harga belum valid.' };
  }

  return { data: created, error: null };
}
