// Edge Function: analytics-chat
// Fetches real grid context from DB, calls Claude API, returns a structured answer.
// Deploy: supabase functions deploy analytics-chat
import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";
import Anthropic from "https://esm.sh/@anthropic-ai/sdk@0.32.0";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS },
  });
}

// ── Build analytics context from DB ──────────────────────────────────────────

async function buildContext(supabase: ReturnType<typeof createClient>) {
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const since7d  = new Date(Date.now() - 7  * 24 * 60 * 60 * 1000).toISOString();

  // Latest reading per device
  const { data: latest } = await supabase
    .from("energy_readings")
    .select("device_id, device_name, power_w, power, voltage, current, power_factor, frequency, energy, latitude, longitude, timestamp")
    .order("timestamp", { ascending: false })
    .limit(300);

  // Hourly averages over last 24 h for demand pattern
  const { data: hourly } = await supabase
    .from("energy_readings")
    .select("power_w, power, timestamp")
    .gte("timestamp", since24h)
    .order("timestamp", { ascending: true })
    .limit(2000);

  // Daily aggregates for cost / weekly trend
  const { data: daily } = await supabase
    .from("daily_aggregates")
    .select("date, total_kwh, peak_power, avg_power, cost_estimated")
    .gte("date", since7d.split("T")[0])
    .order("date", { ascending: false })
    .limit(7);

  // Active alerts
  const { data: alerts } = await supabase
    .from("alerts")
    .select("alert_type, severity, message, created_at")
    .eq("resolved", false)
    .order("created_at", { ascending: false })
    .limit(10);

  // Current price
  const { data: price } = await supabase
    .from("energy_prices")
    .select("price_per_kwh_zmw, tariff_type")
    .order("effective_from", { ascending: false })
    .limit(1)
    .maybeSingle();

  // Derive per-device latest snapshot
  const pw = (r: Record<string, unknown>) =>
    (r.power_w as number | null) ?? (r.power as number | null) ?? 0;

  const byDevice = new Map<string, typeof latest extends null ? never : NonNullable<typeof latest>[number]>();
  for (const r of latest ?? []) {
    if (r.device_id && !byDevice.has(r.device_id)) byDevice.set(r.device_id, r);
  }

  const deviceRows = [...byDevice.values()];
  const powers = deviceRows.map(pw);
  const voltages = deviceRows.map(r => (r.voltage as number) || 0).filter(v => v > 0);
  const frequencies = deviceRows.map(r => (r.frequency as number) || 0).filter(f => f > 0);
  const powerFactors = deviceRows.map(r => (r.power_factor as number) || 0).filter(p => p > 0);

  const totalPower_W   = powers.reduce((a, b) => a + b, 0);
  const peakPower_W    = powers.length ? Math.max(...powers) : 0;
  const avgPower_W     = powers.length ? totalPower_W / powers.length : 0;
  const avgVoltage     = voltages.length  ? voltages.reduce((a, b) => a + b, 0) / voltages.length  : 230;
  const minVoltage     = voltages.length  ? Math.min(...voltages) : 230;
  const maxVoltage     = voltages.length  ? Math.max(...voltages) : 230;
  const avgFrequency   = frequencies.length ? frequencies.reduce((a, b) => a + b, 0) / frequencies.length : 50;
  const avgPF          = powerFactors.length ? powerFactors.reduce((a, b) => a + b, 0) / powerFactors.length : 1;

  // Hourly demand pattern from raw 24h data
  const hourlyBuckets: Record<number, number[]> = {};
  for (const r of hourly ?? []) {
    const h = new Date(r.timestamp as string).getHours();
    if (!hourlyBuckets[h]) hourlyBuckets[h] = [];
    hourlyBuckets[h].push(pw(r));
  }
  const hourlyPattern = Object.entries(hourlyBuckets).map(([h, vals]) => ({
    hour: Number(h),
    avgPower_W: vals.reduce((a, b) => a + b, 0) / vals.length,
  })).sort((a, b) => a.hour - b.hour);

  const peakHour = hourlyPattern.length
    ? hourlyPattern.reduce((a, b) => (b.avgPower_W > a.avgPower_W ? b : a))
    : null;

  // 7-day cost / energy total
  const weekEnergy_kWh = (daily ?? []).reduce((s, d) => s + ((d.total_kwh as number) || 0), 0);
  const weekCost_ZMW   = (daily ?? []).reduce((s, d) => s + ((d.cost_estimated as number) || 0), 0);

  return {
    deviceCount:       byDevice.size,
    totalPower_kW:     +(totalPower_W  / 1000).toFixed(2),
    peakPower_kW:      +(peakPower_W   / 1000).toFixed(2),
    avgPower_kW:       +(avgPower_W    / 1000).toFixed(2),
    avgVoltage_V:      +avgVoltage.toFixed(1),
    minVoltage_V:      +minVoltage.toFixed(1),
    maxVoltage_V:      +maxVoltage.toFixed(1),
    avgFrequency_Hz:   +avgFrequency.toFixed(2),
    avgPowerFactor:    +avgPF.toFixed(3),
    hourlyPattern,
    peakHour:          peakHour ? `${peakHour.hour}:00 (${(peakHour.avgPower_W / 1000).toFixed(2)} kW avg)` : "unknown",
    weekEnergy_kWh:    +weekEnergy_kWh.toFixed(2),
    weekCost_ZMW:      +weekCost_ZMW.toFixed(2),
    pricePerKwh_ZMW:   price?.price_per_kwh_zmw ?? null,
    tariffType:        price?.tariff_type ?? "standard",
    activeAlerts:      (alerts ?? []).map(a => `[${a.severity}] ${a.alert_type}: ${a.message}`),
    daily7d:           (daily ?? []).map(d => ({
      date: d.date,
      kwh:  d.total_kwh,
      peak_kW: d.peak_power ? +(d.peak_power / 1000).toFixed(2) : null,
      cost_ZMW: d.cost_estimated,
    })),
  };
}

// ── System prompt ─────────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `You are an AI energy analyst for the ZESCO Smart Grid monitoring system in Lusaka, Zambia.
You analyse real-time data from ESP32 PZEM-004T energy meters deployed across households and districts.

Grid standards:
- Nominal voltage: 230 V (±6% acceptable: 216–244 V; outside = anomaly)
- Nominal frequency: 50 Hz (±0.5 Hz acceptable)
- Good power factor: ≥ 0.95; warning: 0.85–0.95; poor: < 0.85
- Currency: Zambian Kwacha (ZMW)

When answering:
1. Be concise and direct — 2-4 sentences for the main answer.
2. Reference specific numbers from the context.
3. Flag any anomalies (voltage out of range, low PF, high frequency deviation).
4. Identify demand patterns: morning ramp (06:00–09:00), midday, evening peak (17:00–21:00).
5. For predictions, use the hourly pattern to extrapolate the next few hours.

IMPORTANT: Respond with valid JSON only, in this exact shape:
{
  "answer": "<plain text explanation, 2-4 sentences>",
  "metrics": [
    { "label": "<short label>", "value": "<formatted value with unit>", "status": "<good|warning|danger|info>" }
  ],
  "insight": "<one actionable recommendation for the grid operator>"
}

Include 2–4 relevant metrics drawn from the data context provided.`;

// ── Handler ───────────────────────────────────────────────────────────────────

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (req.method !== "POST")    return json({ error: "Method Not Allowed" }, 405);

  const supabaseUrl  = Deno.env.get("SUPABASE_URL");
  const serviceKey   = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anthropicKey = Deno.env.get("ANTHROPIC_API_KEY");

  if (!supabaseUrl || !serviceKey || !anthropicKey) {
    return json({ error: "Server misconfiguration: missing env vars" }, 500);
  }

  let body: { question?: string };
  try { body = await req.json(); }
  catch { return json({ error: "Invalid JSON body" }, 400); }

  const question = (body.question ?? "").trim();
  if (!question) return json({ error: "question is required" }, 400);

  const db = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });

  const ctx = await buildContext(db);

  const anthropic = new Anthropic({ apiKey: anthropicKey });
  const msg = await anthropic.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 600,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: `Grid data context (live snapshot):\n${JSON.stringify(ctx, null, 2)}\n\nQuestion: ${question}`,
      },
    ],
  });

  const raw = msg.content[0].type === "text" ? msg.content[0].text : "";

  // Parse Claude's JSON response; fall back to plain text if malformed
  let parsed: { answer: string; metrics: unknown[]; insight: string };
  try {
    const match = raw.match(/\{[\s\S]*\}/);
    parsed = match ? JSON.parse(match[0]) : { answer: raw, metrics: [], insight: "" };
  } catch {
    parsed = { answer: raw, metrics: [], insight: "" };
  }

  return json({ ...parsed, context: { deviceCount: ctx.deviceCount, totalPower_kW: ctx.totalPower_kW } });
});
