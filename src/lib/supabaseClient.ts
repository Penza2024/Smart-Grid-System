import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Use local Supabase instance (Docker)
// Falls back to remote if local is not available
const apiUrl = import.meta.env.VITE_API_URL as string | undefined;
const remoteUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const remoteKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

// Determine which URL to use
const url = apiUrl || remoteUrl;
const anonKey = remoteKey || 'local-key-not-needed';

// eslint-disable-next-line no-console
console.log('[Supabase Client] Initializing with:', {
  url: url ? `${url.substring(0, 30)}...` : 'NOT SET',
  isLocal: apiUrl ? true : false,
  hasRemote: remoteUrl ? true : false
});

let client: SupabaseClient | null = null;
if (url) {
  try {
    // For local API, we still create a Supabase client but it will use the local REST API
    client = createClient(url, anonKey);
    // eslint-disable-next-line no-console
    console.log('[Supabase Client] ✓ Client created successfully');
    // eslint-disable-next-line no-console
    console.log('[Supabase Client] Using:', apiUrl ? 'LOCAL API' : 'REMOTE SUPABASE');
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('[Supabase Client] ✗ Failed to create client:', e);
  }
} else {
  // eslint-disable-next-line no-console
  console.error(
    '[Supabase Client] ✗ No API URL configured!',
    { apiUrlSet: !!apiUrl, remoteUrlSet: !!remoteUrl }
  );
}

export const supabase = client;

