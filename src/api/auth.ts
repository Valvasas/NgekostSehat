import { COPY } from '../content/copy';
import { getSupabaseClient, isSupabaseConfigured, toFriendlyErrorMessage } from '../lib/supabase';
import type { ApiResult, UserRole } from '../types/domain';
import {
  authenticateLocalAccount,
  getLocalUser,
  LOCAL_ADMIN_EMAIL,
  LOCAL_DEMO_EMAIL,
  registerLocalAccount,
  seedLocalAdminSession,
  seedLocalDemoJudgeSession,
  setLocalUser,
} from './localStore';

export interface SessionUser {
  id: string;
  email: string;
  displayName?: string;
  role: UserRole;
}

/**
 * Mengembalikan `true` bila `.env` Supabase belum diisi sehingga aplikasi berjalan dalam
 * Mode Demo Lokal menggunakan penyimpanan tangguh (`localStorage` + fallback `window.name`).
 */
export function isDemoFallbackMode(): boolean {
  return !isSupabaseConfigured();
}

export async function getCurrentUser(): Promise<ApiResult<SessionUser | null>> {
  const client = getSupabaseClient();
  if (!client) {
    try {
      return { data: getLocalUser(), error: null };
    } catch (err) {
      return { data: null, error: toFriendlyErrorMessage(err) };
    }
  }

  try {
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) {
      return { data: null, error: null };
    }

    const { data: profileRow } = await client
      .from('profiles')
      .select('display_name, role')
      .eq('id', data.user.id)
      .maybeSingle();

    return {
      data: {
        id: data.user.id,
        email: data.user.email ?? '',
        displayName: profileRow?.display_name ?? undefined,
        role: profileRow?.role ?? 'user',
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
  rememberMe = true,
): Promise<ApiResult<SessionUser>> {
  const cleanEmail = email.trim();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { data: null, error: 'Masukkan alamat email yang valid.' };
  }
  if (password.length < 6) {
    return { data: null, error: 'Kata sandi minimal 6 karakter.' };
  }

  const client = getSupabaseClient();
  if (!client) {
    try {
      const result = authenticateLocalAccount(cleanEmail, password, rememberMe);
      if (result.error || !result.user) {
        return { data: null, error: result.error ?? COPY.errors.invalidCredentials };
      }
      return { data: result.user, error: null };
    } catch (err) {
      return { data: null, error: toFriendlyErrorMessage(err) };
    }
  }

  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });
    if (error || !data.user) {
      return { data: null, error: toFriendlyErrorMessage(error) };
    }

    const { data: profileRow } = await client
      .from('profiles')
      .select('display_name, role')
      .eq('id', data.user.id)
      .maybeSingle();

    return {
      data: {
        id: data.user.id,
        email: data.user.email ?? cleanEmail,
        displayName: profileRow?.display_name ?? undefined,
        role: profileRow?.role ?? 'user',
      },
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
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { data: null, error: 'Masukkan alamat email yang valid.' };
  }
  if (password.length < 6) {
    return { data: null, error: 'Kata sandi minimal 6 karakter.' };
  }

  const client = getSupabaseClient();
  if (!client) {
    try {
      const result = registerLocalAccount(cleanEmail, password, displayName);
      if (result.error || !result.user) {
        return { data: null, error: result.error ?? COPY.errors.validationGeneric };
      }
      return { data: result.user, error: null };
    } catch (err) {
      return { data: null, error: toFriendlyErrorMessage(err) };
    }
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
      data: {
        id: data.user.id,
        email: data.user.email ?? cleanEmail,
        displayName: displayName?.trim(),
        role: 'user',
      },
      error: null,
    };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function signInAsDemoJudge(): Promise<ApiResult<SessionUser>> {
  const client = getSupabaseClient();
  if (!client) {
    try {
      return { data: seedLocalDemoJudgeSession(), error: null };
    } catch (err) {
      return { data: null, error: toFriendlyErrorMessage(err) };
    }
  }

  const demoPassword = import.meta.env.VITE_DEMO_USER_PASSWORD?.trim();
  if (!demoPassword) {
    try {
      return { data: seedLocalDemoJudgeSession(), error: null };
    } catch (err) {
      return { data: null, error: toFriendlyErrorMessage(err) };
    }
  }
  return signInWithEmail(LOCAL_DEMO_EMAIL, demoPassword, true);
}

export async function signInAsDemoAdmin(): Promise<ApiResult<SessionUser>> {
  const client = getSupabaseClient();
  if (!client) {
    try {
      return { data: seedLocalAdminSession(), error: null };
    } catch (err) {
      return { data: null, error: toFriendlyErrorMessage(err) };
    }
  }

  const adminPassword = import.meta.env.VITE_DEMO_ADMIN_PASSWORD?.trim();
  if (!adminPassword) {
    try {
      return { data: seedLocalAdminSession(), error: null };
    } catch (err) {
      return { data: null, error: toFriendlyErrorMessage(err) };
    }
  }
  return signInWithEmail(LOCAL_ADMIN_EMAIL, adminPassword, true);
}

export async function signOut(): Promise<ApiResult<null>> {
  const client = getSupabaseClient();
  try {
    setLocalUser(null);
  } catch {
    // Abaikan error penyimpanan saat logout
  }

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
