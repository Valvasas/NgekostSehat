import { COPY } from '../content/copy';
import { getSupabaseClient, isSupabaseConfigured, toFriendlyErrorMessage } from '../lib/supabase';
import type { ApiResult } from '../types/domain';
import {
  getLocalUser,
  LOCAL_DEMO_EMAIL,
  seedLocalDemoJudgeSession,
  setLocalUser,
} from './localStore';

export interface SessionUser {
  id: string;
  email: string;
  displayName?: string;
}

/**
 * Mengembalikan `true` bila `.env` Supabase belum diisi sehingga aplikasi berjalan dalam
 * Mode Demo Lokal menggunakan `localStorage` agar seluruh fitur tetap bisa diuji langsung.
 */
export function isDemoFallbackMode(): boolean {
  return !isSupabaseConfigured();
}

export async function getCurrentUser(): Promise<ApiResult<SessionUser | null>> {
  const client = getSupabaseClient();
  if (!client) {
    return { data: getLocalUser(), error: null };
  }

  try {
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) {
      return { data: null, error: null };
    }
    return {
      data: {
        id: data.user.id,
        email: data.user.email ?? '',
      },
      error: null,
    };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<ApiResult<SessionUser>> {
  const cleanEmail = email.trim();
  if (!cleanEmail || password.length < 6) {
    return { data: null, error: COPY.errors.validationGeneric };
  }

  const client = getSupabaseClient();
  if (!client) {
    const localId = `local-${cleanEmail.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const user: SessionUser = {
      id: localId,
      email: cleanEmail,
      displayName: cleanEmail.split('@')[0] || 'Anak Kost',
    };
    setLocalUser(user);
    return { data: user, error: null };
  }

  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error || !data.user) {
      return { data: null, error: toFriendlyErrorMessage(error) };
    }
    return {
      data: { id: data.user.id, email: data.user.email ?? cleanEmail },
      error: null,
    };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function signUpWithEmail(
  email: string,
  password: string,
  displayName?: string,
): Promise<ApiResult<SessionUser>> {
  const cleanEmail = email.trim();
  if (!cleanEmail || password.length < 6) {
    return { data: null, error: COPY.errors.validationGeneric };
  }

  const client = getSupabaseClient();
  if (!client) {
    const localId = `local-${cleanEmail.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
    const user: SessionUser = {
      id: localId,
      email: cleanEmail,
      displayName: displayName?.trim() || cleanEmail.split('@')[0] || 'Anak Kost',
    };
    setLocalUser(user);
    return { data: user, error: null };
  }

  try {
    const { data, error } = await client.auth.signUp({
      email: cleanEmail,
      password,
      options: displayName ? { data: { display_name: displayName.trim() } } : undefined,
    });
    if (error || !data.user) {
      return { data: null, error: toFriendlyErrorMessage(error) };
    }
    return {
      data: { id: data.user.id, email: data.user.email ?? cleanEmail },
      error: null,
    };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

/**
 * Login 1-klik khusus Juri IT Competition 2026:
 * - Di Mode Lokal: langsung memuat profil Raka Pratama & riwayat 7 hari terakhir.
 * - Di Mode Supabase aktif: login ke akun demo yang disiapkan `npm run seed:demo`.
 */
export async function signInAsDemoJudge(): Promise<ApiResult<SessionUser>> {
  const client = getSupabaseClient();
  if (!client) {
    const demoUser = seedLocalDemoJudgeSession();
    return { data: demoUser, error: null };
  }

  const demoPassword = import.meta.env.VITE_DEMO_USER_PASSWORD?.trim();
  if (!demoPassword) {
    // Jika password demo tidak dipublikasikan di client env, fallback ke sesi lokal demo agar juri tetap bisa menguji
    const demoUser = seedLocalDemoJudgeSession();
    return { data: demoUser, error: null };
  }

  return signInWithEmail(LOCAL_DEMO_EMAIL, demoPassword);
}

export async function signOut(): Promise<ApiResult<null>> {
  const client = getSupabaseClient();
  setLocalUser(null);

  if (!client) {
    return { data: null, error: null };
  }

  try {
    const { error } = await client.auth.signOut();
    if (error) {
      return { data: null, error: toFriendlyErrorMessage(error) };
    }
    return { data: null, error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}
