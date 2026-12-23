// =============================================================================
// Auriponto — Cliente Supabase Seguro
// Nunca utiliza service_role no aplicativo mobile/web.
// =============================================================================

import { createClient } from '@supabase/supabase-js';
import { getSecureItem, removeSecureItem, setSecureItem } from '@/services/security/encryptedStorage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim() ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? '';

export const isGoogleOAuthEnabled =
  process.env.EXPO_PUBLIC_GOOGLE_OAUTH_ENABLED?.toLowerCase() === 'true';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    !supabaseAnonKey.includes('service_role')
);

const secureAuthStorage = {
  getItem: (key: string) => getSecureItem(key),
  setItem: (key: string, value: string) => setSecureItem(key, value),
  removeItem: (key: string) => removeSecureItem(key),
};

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storage: secureAuthStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

/**
 * Gera URL assinada temporária para mídias/documentos armazenados em buckets privados.
 */
export async function getSignedMediaUrl(
  bucket: 'patient-media' | 'clinical-documents',
  path: string,
  expiresInSeconds = 300
): Promise<string | null> {
  if (!supabase || !path) return null;
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresInSeconds);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}
