# Bugs and Fixes

All critical bugs identified and resolved across the project lifecycle.

---

## Bug 1 — Missing `apikey` Header (ALL Supabase REST calls silently failing)

**Discovered:** 2026-05-12  
**Severity:** Critical — nothing worked  
**Symptom:** All API calls returning 401 or empty data with no visible error in the UI.

**Root cause:** Supabase requires an `apikey: <anon_key>` header on every REST request, in addition to the `Authorization` header. The initial implementation was only sending `Authorization: Bearer <token>`, which is not sufficient.

**Fix:**
- `consumer-app/src/services/authService.ts` — added `getAuthHeaders()` method that always includes both `apikey` and `Authorization`
- `dashboard.html` — updated all `fetch()` calls to include `apikey` header
- All service files now use `authService.getAuthHeaders()` consistently

---

## Bug 2 — Auth Calling Wrong Endpoint

**Discovered:** 2026-05-12  
**Severity:** Critical — login broken  
**Symptom:** Login returned 404 or "function not found" error.

**Root cause:** `authService.ts` was calling `POST /rpc/authenticate_user` — a PostgreSQL RPC function that was never created in the database. Meter-number auth needs server-side JWT minting which cannot be done in a plain SQL function (it requires access to `SUPABASE_JWT_SECRET`).

**Fix:**
- Created `supabase/functions/authenticate-consumer/index.ts` — a Deno Edge Function that validates credentials and signs a JWT using `SUPABASE_JWT_SECRET`
- Updated `authService.ts` to call `POST /functions/v1/authenticate-consumer`
- Auth endpoint: `${SUPABASE_URL}/functions/v1/authenticate-consumer`

---

## Bug 3 — Wrong Energy Price Endpoint and Field Name

**Discovered:** 2026-05-12  
**Severity:** High — cost calculations broken  
**Symptom:** Cost per kWh showed as zero or caused a JavaScript error.

**Root cause:**
- Frontend called `/current_energy_price` — a table that does not exist
- Even after pointing to the correct table, the field was read as `price_per_kwh` but the actual column is `price_per_kwh_zmw`

**Fix:**
- Changed endpoint to `/energy_prices?order=valid_from.desc&limit=1`
- Changed field access to `.price_per_kwh_zmw`

---

## Bug 4 — Schema ↔ Frontend Field Name Mismatches

**Discovered:** 2026-05-12  
**Severity:** High — all data display broken  
**Symptom:** Charts and tables showed no data; no JavaScript errors (just empty arrays).

**Root cause:** The database `readings` table uses column names that differ from what the frontend components expect:

| DB column | Frontend expected |
|-----------|-------------------|
| `recorded_at` | `timestamp` |
| `power` | `power_w` |
| `energy` | `energy_kwh` |

The `recorded_at` rename was done in `migration.sql` to avoid the PostgreSQL reserved word `timestamp`, but the frontend was never updated to match.

**Fix:** Created `raw_readings` VIEW in `sql/consumer_app_setup.sql`:
```sql
CREATE OR REPLACE VIEW public.raw_readings AS
SELECT id, device_id, voltage, current,
  power        AS power_w,
  energy       AS energy_kwh,
  frequency, power_factor,
  recorded_at  AS timestamp
FROM public.readings;
```
Frontend components query `raw_readings` instead of `readings` directly.

---

## Bug 5 — Missing Tables

**Discovered:** 2026-05-12  
**Severity:** High — consumer app features non-functional  
**Symptom:** Queries for `daily_aggregates`, `energy_prices`, `notifications_log` returned 404.

**Root cause:** These three tables were referenced throughout the frontend but were never included in `sql/migration.sql`.

**Fix:** `sql/consumer_app_setup.sql` creates all three tables with correct column definitions.

---

## Bug 6 — Device Table Column Mismatches

**Discovered:** 2026-05-12  
**Severity:** Medium — device listing/pairing broken  
**Symptom:** Device list components showed no results or JavaScript type errors.

**Root cause:** The `devices` table had `device_name` but the frontend expected columns `name`, `location`, `device_type`, and `created_at`.

**Fix:** `sql/consumer_app_setup.sql` adds the missing columns and creates a trigger that keeps `name` synced with `device_name`:
```sql
ALTER TABLE devices ADD COLUMN IF NOT EXISTS name text;
ALTER TABLE devices ADD COLUMN IF NOT EXISTS location text;
ALTER TABLE devices ADD COLUMN IF NOT EXISTS device_type text;
-- Trigger: on INSERT/UPDATE of device_name, copy to name
```

---

## Bug 7 — Placeholder Anon Keys in `.env.local`

**Discovered:** 2026-05-12  
**Severity:** Critical — nothing could authenticate  
**Symptom:** All requests returned 401; JWT decode errors in browser console.

**Root cause:** Both `/.env.local` and `/consumer-app/.env.local` contained `REPLACE_WITH_REAL_ANON_KEY` as the value for `VITE_SUPABASE_ANON_KEY`. The Supabase client was sending this literal string as the API key.

**Fix:** Updated `.env.local` files with instructions. The real anon key must be obtained from:  
Supabase Dashboard → Project Settings → API → `anon` / `public` key.

---

## Bug 8 — JWT Secret Mismatch (local Docker only)

**Discovered:** 2026-04-06 during initial local Docker setup  
**Severity:** High (local development only)  
**Symptom:** JWT validation failed in Supabase Auth even with correct credentials.

**Root cause:** The local Supabase Docker stack generates its own `SUPABASE_JWT_SECRET` which must match across all services (Kong, Auth, Edge Functions). The `docker-compose.yml` had a different secret than what was configured in `kong.yml`.

**Fix:** `fix-jwt-auth.sql` and `reinit-auth.sql` scripts to reset auth state. Updated `kong.yml` to use consistent JWT secret. (This bug is moot for remote Supabase deployment.)

---

## Bug 9 — RLS Blocking Sensor Map Public Reads

**Discovered:** 2026-05-12  
**Severity:** Medium — sensor map empty for non-authenticated users  
**Symptom:** Sensor map showed no sensors when viewed without login.

**Root cause:** RLS policy on `devices` required authentication. The sensor map in the grid management app was designed to be publicly viewable.

**Fix:** `sql/fix_sensor_map_rls.sql` adds a public SELECT policy on `devices` for rows where the device is `active`.

---

## Bug 10 — ESP32 UART Pin Conflict (firmware)

**Discovered:** 2026-04-10 during hardware testing  
**Severity:** High — PZEM readings corrupted  
**Symptom:** PZEM returned garbage data or no response.

**Root cause:** Initial pin assignment used GPIO 43/44 (U0TXD/U0RXD) for PZEM — these are the USB-serial bridge pins and conflict with the USB CDC console.

**Fix:** Moved PZEM UART to GPIO 45/46 (free J3 header pins):
```cpp
#define PZEM_RX  45   // connects to PZEM TX
#define PZEM_TX  46   // connects to PZEM RX
```

---

## Bug 11 — LoRa `ingest-chirpstack` Device Lookup Failure

**Discovered:** 2026-04-10  
**Severity:** Medium — readings not reaching database  
**Symptom:** ChirpStack showed successful uplinks but `readings` table remained empty.

**Root cause:** The Edge Function expected `payload.deviceInfo.devEui` but some ChirpStack versions send `payload.dev_eui` at the top level. Also, devices weren't pre-registered in the `devices` table, so the lookup returned null.

**Fix:**
- Edge Function updated to check both paths: `payload?.deviceInfo?.devEui ?? payload?.dev_eui`
- Device pre-registration documented; `sql/device_registry.sql` and `setup-esp32-supabase.sql` added to simplify this

---

## Bug 12 — Consumer App Auth Headers Missing on Supabase JS Client

**Discovered:** 2026-05-12  
**Severity:** Medium — some queries worked, others failed  
**Symptom:** Inconsistent behaviour — some components showed data, others didn't.

**Root cause:** Components using the Supabase JS client (`supabaseClient.ts`) worked correctly because the client handles auth headers automatically. Components using raw `fetch()` calls missed the `apikey` header.

**Fix:** All raw `fetch()` calls replaced with either the Supabase JS client or `authService.getAuthHeaders()`.

---

## Remaining Manual Steps (as of 2026-05-15)

These items require human action and cannot be automated:

1. **Obtain real anon key** from Supabase Dashboard → Settings → API
2. **Replace** `REPLACE_WITH_REAL_ANON_KEY` in:
   - `/.env.local`
   - `/consumer-app/.env.local`
3. **Run** `sql/consumer_app_setup.sql` in Supabase SQL Editor (after migration.sql)
4. **Deploy Edge Functions:**
   ```bash
   supabase functions deploy authenticate-consumer
   supabase functions deploy ingest-chirpstack
   ```
5. **Configure ChirpStack** HTTP integration to POST to:
   `https://flfrkvrgfotiygkthqig.supabase.co/functions/v1/ingest-chirpstack`
6. **Flash ESP32** with compiled firmware; configure WiFi via AP portal
