-- =============================================================================
-- Smart Grid System: Consumer App Database Setup (Supabase Remote)
-- Run in the Supabase SQL Editor AFTER migration.sql.
-- Do NOT run on local Docker — this file targets remote Supabase.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. EXTEND users TABLE (migration.sql omits meter_number / password / name)
-- ---------------------------------------------------------------------------
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS meter_number TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS password_hash TEXT,
  ADD COLUMN IF NOT EXISTS name         TEXT;

UPDATE public.users SET name = full_name WHERE name IS NULL AND full_name IS NOT NULL;

-- ---------------------------------------------------------------------------
-- 2. EXTEND devices TABLE (migration.sql uses device_name; frontend needs name)
-- ---------------------------------------------------------------------------
ALTER TABLE public.devices
  ADD COLUMN IF NOT EXISTS name        TEXT,
  ADD COLUMN IF NOT EXISTS location    TEXT,
  ADD COLUMN IF NOT EXISTS device_type TEXT NOT NULL DEFAULT 'esp32',
  ADD COLUMN IF NOT EXISTS created_at  TIMESTAMPTZ NOT NULL DEFAULT now();

-- Sync name ← device_name for existing rows
UPDATE public.devices SET name = device_name WHERE name IS NULL;

-- Keep name in sync with device_name going forward
CREATE OR REPLACE FUNCTION public.sync_device_name()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.name IS NULL THEN NEW.name := NEW.device_name; END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_device_name ON public.devices;
CREATE TRIGGER trg_sync_device_name
  BEFORE INSERT OR UPDATE ON public.devices
  FOR EACH ROW EXECUTE FUNCTION public.sync_device_name();

-- ---------------------------------------------------------------------------
-- 3. raw_readings VIEW
--    Frontend queries /raw_readings with timestamp, power_w, energy_kwh.
--    This VIEW maps the readings table to those expected column names.
-- ---------------------------------------------------------------------------
DROP VIEW IF EXISTS public.raw_readings;
CREATE VIEW public.raw_readings AS
SELECT
  id,
  device_id,
  recorded_at               AS timestamp,
  voltage,
  current,
  power                     AS power_w,
  energy                    AS energy_kwh,
  NULL::double precision    AS power_factor,
  NULL::double precision    AS frequency,
  snr,
  rssi,
  battery_level,
  recorded_at               AS created_at
FROM public.readings;

GRANT SELECT ON public.raw_readings TO anon;
GRANT SELECT ON public.raw_readings TO authenticated;

-- ---------------------------------------------------------------------------
-- 4. daily_aggregates TABLE
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.daily_aggregates (
  id               UUID             PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id        UUID             NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  date             DATE             NOT NULL,
  total_energy_kwh DOUBLE PRECISION NOT NULL DEFAULT 0,
  avg_power_w      DOUBLE PRECISION NOT NULL DEFAULT 0,
  peak_power_w     DOUBLE PRECISION NOT NULL DEFAULT 0,
  min_power_w      DOUBLE PRECISION NOT NULL DEFAULT 0,
  cost_estimated   DOUBLE PRECISION NOT NULL DEFAULT 0,
  created_at       TIMESTAMPTZ      NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ      NOT NULL DEFAULT now(),
  UNIQUE (device_id, date)
);

CREATE INDEX IF NOT EXISTS da_device_date_idx
  ON public.daily_aggregates(device_id, date DESC);

ALTER TABLE public.daily_aggregates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS da_public_read ON public.daily_aggregates;
CREATE POLICY da_public_read ON public.daily_aggregates
  FOR SELECT USING (true);

GRANT SELECT ON public.daily_aggregates TO anon;
GRANT ALL    ON public.daily_aggregates TO authenticated;

-- ---------------------------------------------------------------------------
-- 5. energy_prices TABLE
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.energy_prices (
  id                  UUID             PRIMARY KEY DEFAULT uuid_generate_v4(),
  timestamp           TIMESTAMPTZ      NOT NULL DEFAULT now(),
  price_per_kwh_zmw   DOUBLE PRECISION NOT NULL DEFAULT 1.87,
  tariff_type         TEXT             NOT NULL DEFAULT 'residential',
  peak_multiplier     DOUBLE PRECISION DEFAULT 1.5,
  off_peak_multiplier DOUBLE PRECISION DEFAULT 0.8,
  peak_hours_start    INTEGER          DEFAULT 6,
  peak_hours_end      INTEGER          DEFAULT 22,
  source_api          TEXT,
  created_at          TIMESTAMPTZ      NOT NULL DEFAULT now()
);

GRANT SELECT ON public.energy_prices TO anon;
GRANT ALL    ON public.energy_prices TO authenticated;

-- Seed ZESCO 2024 residential rate
INSERT INTO public.energy_prices (price_per_kwh_zmw, tariff_type, source_api)
VALUES (1.87, 'residential', 'ZESCO 2024 tariff')
ON CONFLICT DO NOTHING;

-- ---------------------------------------------------------------------------
-- 6. notifications_log TABLE
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications_log (
  id         UUID        PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID        REFERENCES public.users(id)   ON DELETE CASCADE,
  device_id  UUID        REFERENCES public.devices(id) ON DELETE SET NULL,
  type       TEXT        NOT NULL DEFAULT 'info',
  title      TEXT,
  message    TEXT        NOT NULL,
  read       BOOLEAN     NOT NULL DEFAULT false,
  action_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS notif_user_idx
  ON public.notifications_log(user_id, created_at DESC);

ALTER TABLE public.notifications_log ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS notif_owner_read ON public.notifications_log;
CREATE POLICY notif_owner_read ON public.notifications_log
  FOR SELECT USING (
    auth.uid() = user_id OR user_id IS NULL
  );

GRANT SELECT ON public.notifications_log TO anon;
GRANT ALL    ON public.notifications_log TO authenticated;

-- ---------------------------------------------------------------------------
-- 7. verify_password — helper called by the authenticate-consumer Edge Function
-- ---------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.verify_password(p_hash TEXT, p_password TEXT)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER AS $$
  SELECT p_hash IS NOT NULL AND p_hash = crypt(p_password, p_hash);
$$;

GRANT EXECUTE ON FUNCTION public.verify_password(TEXT, TEXT) TO anon;
GRANT EXECUTE ON FUNCTION public.verify_password(TEXT, TEXT) TO authenticated;

-- Also grant existing RPC functions to anon
GRANT EXECUTE ON FUNCTION public.get_latest_readings_with_coords() TO anon;
GRANT EXECUTE ON FUNCTION public.get_latest_readings_in_bbox(
  double precision, double precision, double precision, double precision
) TO anon;

-- ---------------------------------------------------------------------------
-- 8. GRANT table-level SELECT to anon (required for Supabase REST API)
-- ---------------------------------------------------------------------------
GRANT SELECT ON public.readings  TO anon;
GRANT SELECT ON public.devices   TO anon;
GRANT SELECT ON public.users     TO anon;
GRANT SELECT ON public.alerts    TO anon;
GRANT SELECT ON public.settings  TO anon;

-- ---------------------------------------------------------------------------
-- 9. TEST DATA
--    Consumer: METER-001 / password123
-- ---------------------------------------------------------------------------

-- Test consumer user
INSERT INTO public.users (email, full_name, name, meter_number, password_hash, role)
VALUES (
  'consumer@smartgrid.local',
  'Chanda Mwale',
  'Chanda Mwale',
  'METER-001',
  crypt('password123', gen_salt('bf')),
  'client'
)
ON CONFLICT (email) DO UPDATE SET
  meter_number  = EXCLUDED.meter_number,
  password_hash = EXCLUDED.password_hash,
  name          = EXCLUDED.name;

-- Test device
WITH u AS (SELECT id FROM public.users WHERE meter_number = 'METER-001')
INSERT INTO public.devices
  (user_id, device_name, name, dev_eui, location, device_type, latitude, longitude, status)
SELECT
  u.id, 'Main Meter', 'Main Meter', 'ESP32-METER-001',
  'Lusaka, Zambia', 'esp32', -15.3875, 28.3228, 'active'
FROM u
ON CONFLICT (dev_eui) DO NOTHING;

-- 48 h of synthetic readings (5-min intervals)
WITH dev AS (SELECT id FROM public.devices WHERE dev_eui = 'ESP32-METER-001'),
series AS (
  SELECT generate_series(
    now() - interval '48 hours', now(), interval '5 minutes'
  ) AS ts
)
INSERT INTO public.readings
  (device_id, recorded_at, voltage, current, power, energy, latitude, longitude)
SELECT
  dev.id,
  series.ts,
  230 + (random() * 10 - 5),
  2   + (random() * 8),
  (2  + random() * 8) * (230 + random() * 10) * 0.85,
  (extract(epoch FROM series.ts - (now() - interval '48 hours')) / 3600) * 0.8,
  -15.3875 + (random() * 0.002 - 0.001),
   28.3228 + (random() * 0.002 - 0.001)
FROM dev, series
ON CONFLICT DO NOTHING;

-- Today's aggregate
WITH dev AS (SELECT id FROM public.devices WHERE dev_eui = 'ESP32-METER-001'),
stats AS (
  SELECT device_id,
    COALESCE(SUM(power) * (5.0/60.0) / 1000, 0) AS total_energy_kwh,
    COALESCE(AVG(power), 0)                       AS avg_power_w,
    COALESCE(MAX(power), 0)                       AS peak_power_w,
    COALESCE(MIN(power), 0)                       AS min_power_w
  FROM public.readings
  WHERE device_id = (SELECT id FROM dev)
    AND recorded_at >= current_date
  GROUP BY device_id
)
INSERT INTO public.daily_aggregates
  (device_id, date, total_energy_kwh, avg_power_w, peak_power_w, min_power_w, cost_estimated)
SELECT device_id, current_date,
  total_energy_kwh, avg_power_w, peak_power_w, min_power_w,
  total_energy_kwh * 1.87
FROM stats
ON CONFLICT (device_id, date) DO UPDATE SET
  total_energy_kwh = EXCLUDED.total_energy_kwh,
  avg_power_w      = EXCLUDED.avg_power_w,
  peak_power_w     = EXCLUDED.peak_power_w,
  min_power_w      = EXCLUDED.min_power_w,
  cost_estimated   = EXCLUDED.cost_estimated,
  updated_at       = now();

-- Welcome notification
WITH u AS (SELECT id FROM public.users WHERE meter_number = 'METER-001'),
     d AS (SELECT id FROM public.devices WHERE dev_eui = 'ESP32-METER-001')
INSERT INTO public.notifications_log (user_id, device_id, type, title, message)
SELECT u.id, d.id, 'info', 'Welcome to Smart Grid',
  'Your meter METER-001 is connected and recording energy data.'
FROM u, d;

-- Done
DO $$ BEGIN
  RAISE NOTICE 'Setup complete. Login: METER-001 / password123';
END $$;
