import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { getAdminClient, getBearerToken } from "./auth.ts";

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Max-Age': '86400'
    }
  });
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Max-Age': '86400'
      }
    });
  }

  const url = new URL(req.url);
  const path = url.pathname.replace(/\/+$/, '');

  try {
    // Optionally read token for future user-scoped endpoints
    const token = getBearerToken(req);
    // For now we use admin client for read-only aggregated data
    const supabase = getAdminClient();

    // GET /readings/latest → calls RPC get_latest_readings_with_coords
    if (req.method === 'GET' && path.endsWith('/readings/latest')) {
      const { data, error } = await supabase.rpc('get_latest_readings_with_coords');
      if (error) return json({ success: false, error: error.message }, 500);
      // Add compatibility: if RPC returns recorded_at, also include timestamp for older clients
      const mapped = (data || []).map((r: Record<string, unknown>) => {
        const recorded = r['recorded_at'] as string | undefined;
        const ts = r['timestamp'] as string | undefined;
        return { ...r, timestamp: recorded ?? ts };
      });
      return json({ success: true, data: mapped });
    }

    return json({ success: false, error: 'Not Found' }, 404);
  } catch (e) {
    let msg = 'unknown';
    if (e instanceof Error) msg = e.message;
    else msg = String(e);
    return json({ success: false, error: msg }, 500);
  }
});


