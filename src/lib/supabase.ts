import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { COPY } from '../content/copy';
import type { Database } from '../types/db';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

let cachedClient: SupabaseClient<Database> | null = null;

/**
 * Mengecek apakah variabel environment client Supabase (`VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY`)
 * sudah diisi dengan nilai valid (bukan placeholder).
 */
export function isSupabaseConfigured(): boolean {
  return (
    Boolean(supabaseUrl) && Boolean(supabaseAnonKey) && !supabaseAnonKey.startsWith('isi-dengan-')
  );
}

/**
 * Mengembalikan singleton client Supabase bertipe `Database` menggunakan anon key saja.
 * Jangan pernah memakai `service_role` di kode browser!
 */
export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (!isSupabaseConfigured()) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = createClient<Database>(supabaseUrl, supabaseAnonKey);
  }
  return cachedClient;
}

/**
 * Menerjemahkan error mentah Postgres / Auth / jaringan ke pesan ramah pengguna berbahasa Indonesia.
 * Mencegah kebocoran detail skema database atau stack trace ke layar pengguna.
 */
export function toFriendlyErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return COPY.errors.unknown;
  }

  const record = error as { code?: string; message?: string; status?: number };
  const code = record.code ?? '';
  const msg = (record.message ?? '').toLowerCase();

  if (code === '23505') {
    return COPY.errors.duplicateLog;
  }
  if (code === '23514' || code === '22P02' || code === '23502') {
    return COPY.errors.validationGeneric;
  }
  if (code === '42501' || record.status === 401 || record.status === 403) {
    return COPY.errors.authRequired;
  }
  if (msg.includes('invalid login credentials')) {
    return COPY.errors.invalidCredentials;
  }
  if (msg.includes('user already registered')) {
    return COPY.errors.emailAlreadyUsed;
  }
  if (msg.includes('failed to fetch') || msg.includes('network')) {
    return COPY.errors.networkFailed;
  }

  return COPY.errors.unknown;
}
