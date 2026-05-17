import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Use remote Supabase instance
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

// Fallback to old env vars for backward compatibility
const apiUrl = import.meta.env.VITE_API_URL as string | undefined;
const remoteKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Determine which URL to use (prioritize new remote config)
const url = supabaseUrl || apiUrl;
const anonKey = supabaseKey || remoteKey || 'local-key-not-needed';

// eslint-disable-next-line no-console
console.log('[Supabase Client] Initializing with:', {
  url: url ? `${url.substring(0, 30)}...` : 'NOT SET',
  isRemote: supabaseUrl ? true : false,
  hasKey: !!anonKey
});

let client: SupabaseClient | null = null;
if (url) {
  try {
    // For local API, we still create a Supabase client but it will use the local REST API
    client = createClient(url, anonKey);
    // eslint-disable-next-line no-console
    console.log('[Supabase Client] ✓ Client created successfully');
    // eslint-disable-next-line no-console
    console.log('[Supabase Client] Using:', supabaseUrl ? 'REMOTE SUPABASE' : 'LOCAL API');
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[Supabase Client] ✗ Failed to create client:', e);
  }
} else {
  // eslint-disable-next-line no-console
  console.error(
    '[Supabase Client] ✗ No Supabase URL configured!',
    { supabaseUrlSet: !!supabaseUrl, apiUrlSet: !!apiUrl }
  );
}

export const supabase = client;

