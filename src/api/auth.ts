import type { User } from '@supabase/supabase-js';
import { COPY } from '../content/copy';
import { getSupabaseClient, toFriendlyErrorMessage } from '../lib/supabase';
import type { ApiResult } from '../types/domain';

export async function getCurrentUser(): Promise<ApiResult<User>> {
  const client = getSupabaseClient();
  if (!client) {
    return { data: null, error: COPY.errors.supabaseNotConfigured };
  }

  try {
    const { data, error } = await client.auth.getUser();
    if (error) {
      return { data: null, error: toFriendlyErrorMessage(error) };
    }
    return { data: data.user, error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function signInWithEmail(email: string, password: string): Promise<ApiResult<User>> {
  const client = getSupabaseClient();
  if (!client) {
    return { data: null, error: COPY.errors.supabaseNotConfigured };
  }

  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { data: null, error: toFriendlyErrorMessage(error) };
    }
    return { data: data.user, error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function signUpWithEmail(email: string, password: string): Promise<ApiResult<User>> {
  const client = getSupabaseClient();
  if (!client) {
    return { data: null, error: COPY.errors.supabaseNotConfigured };
  }

  try {
    const { data, error } = await client.auth.signUp({
      email: email.trim(),
      password,
    });
    if (error) {
      return { data: null, error: toFriendlyErrorMessage(error) };
    }
    return { data: data.user, error: null };
  } catch (err) {
    return { data: null, error: toFriendlyErrorMessage(err) };
  }
}

export async function signOut(): Promise<ApiResult<null>> {
  const client = getSupabaseClient();
  if (!client) {
    return { data: null, error: COPY.errors.supabaseNotConfigured };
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
