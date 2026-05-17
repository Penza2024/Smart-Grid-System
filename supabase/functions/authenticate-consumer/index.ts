// Supabase Edge Function: authenticate-consumer
// Validates meter_number + password and returns a Supabase-compatible JWT.
// Deploy: supabase functions deploy authenticate-consumer
import { serve } from "https://deno.land/std@0.208.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...CORS },
  });
}

// URL-safe base64 (RFC 4648 §5)
function base64url(data: string | ArrayBuffer): string {
  const bytes =
    typeof data === "string"
      ? new TextEncoder().encode(data)
      : new Uint8Array(data);
  // btoa works on latin1; map each byte to a char
  const binary = Array.from(bytes, (b) => String.fromCharCode(b)).join("");
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=/g, "");
}

// Build a Supabase-compatible HS256 JWT using native Web Crypto
async function mintJWT(
  payload: Record<string, unknown>,
  secret: string
): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64url(JSON.stringify(payload));
  const signingInput = `${header}.${body}`;
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(signingInput)
  );
  return `${signingInput}.${base64url(sig)}`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS });
  }
  if (req.method !== "POST") return json({ error: "Method Not Allowed" }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const jwtSecret = Deno.env.get("SUPABASE_JWT_SECRET");

  if (!supabaseUrl || !serviceKey || !jwtSecret) {
    return json({ error: "Server misconfiguration" }, 500);
  }

  let body: { p_meter_number?: string; p_password?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const { p_meter_number, p_password } = body;
  if (!p_meter_number || !p_password) {
    return json({ error: "meter_number and password are required" }, 400);
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });

  // Lookup user
  const { data: user, error: userErr } = await supabase
    .from("users")
    .select("id, email, meter_number, name, full_name, password_hash")
    .eq("meter_number", p_meter_number)
    .single();

  if (userErr || !user) {
    return json({ error: "Invalid credentials" }, 401);
  }

  // Verify bcrypt password via database helper (keeps bcrypt work server-side)
  const { data: valid, error: verifyErr } = await supabase.rpc(
    "verify_password",
    { p_hash: user.password_hash, p_password }
  );

  if (verifyErr || !valid) {
    return json({ error: "Invalid credentials" }, 401);
  }

  const now = Math.floor(Date.now() / 1000);
  const token = await mintJWT(
    {
      iss: "supabase",
      aud: "authenticated",
      role: "authenticated",
      sub: user.id,
      email: user.email,
      meter_number: user.meter_number,
      iat: now,
      exp: now + 60 * 60 * 24, // 24 h
    },
    jwtSecret
  );

  return json({
    user: {
      id: user.id,
      meter_number: user.meter_number,
      name: user.name ?? user.full_name ?? user.email.split("@")[0],
      email: user.email,
    },
    token,
  });
});
