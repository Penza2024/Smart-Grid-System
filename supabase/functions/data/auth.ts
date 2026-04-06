import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

export function getAdminClient(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !serviceKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false }
  });
}

export function getBearerToken(req: Request): string | null {
  const hdr = req.headers.get('authorization') || req.headers.get('Authorization');
  if (!hdr) return null;
  const parts = hdr.split(' ');
  if (parts.length === 2 && parts[0].toLowerCase() === 'bearer') return parts[1];
  return null;
}


