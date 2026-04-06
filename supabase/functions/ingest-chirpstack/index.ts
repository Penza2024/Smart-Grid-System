// Supabase Edge Function: ingest-chirpstack
// Deploy: supabase functions deploy ingest-chirpstack
import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Max-Age': '86400'
    }
  });
}

serve(async (req) => {
  // CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Max-Age': '86400'
      }
    });
  }

  if (req.method !== 'POST') return json({ error: 'Method Not Allowed' }, 405);

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !supabaseKey) return json({ error: 'Missing env' }, 500);
  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false }
  });

  try {
    const payload = await req.json();
    const devEui: string | undefined = payload?.deviceInfo?.devEui ?? payload?.dev_eui;
    const decoded = payload?.objectJSON ?? payload?.decoded ?? payload?.object;

    if (!devEui) return json({ error: 'Missing devEui' }, 400);

    const { data: device, error: devErr } = await supabase
      .from('devices')
      .select('id')
      .eq('dev_eui', devEui)
      .single();
    if (devErr || !device) return json({ error: 'Device not found' }, 404);

    const reading = {
      device_id: device.id,
      voltage: decoded?.voltage ?? null,
      current: decoded?.current ?? null,
      power: decoded?.power ?? null,
      energy: decoded?.energy ?? null,
      latitude: decoded?.lat ?? payload?.gps?.latitude ?? null,
      longitude: decoded?.lng ?? payload?.gps?.longitude ?? null,
      snr: payload?.rxInfo?.[0]?.loRaSNR ?? payload?.rxInfo?.[0]?.snr ?? null,
      rssi: payload?.rxInfo?.[0]?.rssi ?? null,
      battery_level: decoded?.battery ?? null,
      raw_payload: JSON.stringify(payload)
    };

    const { error: insErr } = await supabase.from('readings').insert(reading);
    if (insErr) return json({ error: insErr.message }, 500);

    await supabase
      .from('devices')
      .update({
        last_seen: new Date().toISOString(),
        latitude: reading.latitude ?? undefined,
        longitude: reading.longitude ?? undefined
      })
      .eq('id', device.id);

    return json({ success: true });
  } catch (e) {
    const msg = e && typeof e === 'object' && 'message' in e ? (e as any).message : 'unknown';
    return json({ error: `Bad Request: ${msg}` }, 400);
  }
});

