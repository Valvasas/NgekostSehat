import { COPY } from '../content/copy';
import { getSupabaseClient, toFriendlyErrorMessage } from '../lib/supabase';
import type { Database } from '../types/db';
import type { ApiResult, Place, PlaceType } from '../types/domain';
import { addLocalPendingPlace, getLocalApprovedPlaces, getLocalUser } from './localStore';

type PlaceRow = Database['public']['Tables']['places']['Row'];
type PlaceInsert = Database['public']['Tables']['places']['Insert'];

function mapPlaceRow(row: PlaceRow): Place {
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

/**
 * Mengambil daftar tempat makan yang sudah disetujui (`status = 'approved'`).
 */
export async function fetchApprovedPlaces(cityId?: string): Promise<ApiResult<Place[]>> {
  const client = getSupabaseClient();
  if (!client) {
    return { data: getLocalApprovedPlaces(cityId), error: null };
  }

  try {
    let query = client
      .from('places')
      .select('id, city_id, name, type, address, lat, lng, price_range, submitted_by, status')
      .eq('status', 'approved')
      .order('name', { ascending: true });

    if (cityId) {
      query = query.eq('city_id', cityId);
    }

    const { data, error } = await query;
    if (error) {
      return { data: null, error: toFriendlyErrorMessage(error) };
    }

    return { data: (data ?? []).map(mapPlaceRow), error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export interface SubmitPlaceInput {
  cityId: string;
  name: string;
  type: PlaceType;
  address: string;
  priceRange: string;
  lat?: number | null;
  lng?: number | null;
}

/**
 * Mengirim usulan warung/pasar baru dari komunitas dengan status `pending`.
 * Catatan RLS: sengaja TIDAK memanggil `.select()` setelah `.insert()` karena baris baru
 * berstatus `pending`, sedangkan kebijakan SELECT publik hanya mengizinkan `status = 'approved'`.
 */
export async function submitPlace(
  input: SubmitPlaceInput,
): Promise<ApiResult<{ submitted: true }>> {
  const client = getSupabaseClient();
  if (!client) {
    const localUser = getLocalUser();
    addLocalPendingPlace(localUser?.id ?? 'guest', input);
    return { data: { submitted: true }, error: null };
  }

  try {
    const {
      data: { user },
      error: authErr,
    } = await client.auth.getUser();
    if (authErr || !user) {
      return { data: null, error: COPY.errors.authRequired };
    }

    const payload: PlaceInsert = {
      city_id: input.cityId,
      name: input.name.trim(),
      type: input.type,
      address: input.address.trim(),
      price_range: input.priceRange.trim(),
      lat: input.lat ?? null,
      lng: input.lng ?? null,
      submitted_by: user.id,
      status: 'pending',
    };

    const { error } = await client.from('places').insert(payload);
    if (error) {
      return { data: null, error: toFriendlyErrorMessage(error) };
    }

    return { data: { submitted: true }, error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}
