// Modular Supabase configuration & client readiness check.
// When VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are provided in .env,
// cmsRepository.ts can seamlessly connect to Supabase REST / Auth / Storage APIs.

export interface SupabaseEnvConfig {
  url: string;
  anonKey: string;
  storageBucket: string;
  configured: boolean;
}

export function getSupabaseConfig(): SupabaseEnvConfig {
  const url = String(import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  const storageBucket = String(import.meta.env.VITE_SUPABASE_STORAGE_BUCKET || 'property-media').trim();

  return {
    url,
    anonKey,
    storageBucket,
    configured: Boolean(url && anonKey),
  };
}

export function getBackendProviderName(): 'supabase' | 'local-preview' {
  return getSupabaseConfig().configured ? 'supabase' : 'local-preview';
}

export function buildSupabaseHeaders(accessToken?: string): HeadersInit {
  const { anonKey } = getSupabaseConfig();
  return {
    apikey: anonKey,
    Authorization: `Bearer ${accessToken || anonKey}`,
    'Content-Type': 'application/json',
  };
}
