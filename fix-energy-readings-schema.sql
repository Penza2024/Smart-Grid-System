-- ================================================================
-- Fix energy_readings schema to match ESP32 firmware payload
-- Run this in: Supabase Dashboard → SQL Editor → New Query → Run
-- ================================================================

-- 1. Add power_w column if missing (ESP posts "power_w", not "power")
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'energy_readings'
      AND column_name  = 'power_w'
  ) THEN
    ALTER TABLE public.energy_readings ADD COLUMN power_w FLOAT;
    -- Copy any existing data from the old "power" column
    UPDATE public.energy_readings SET power_w = power WHERE power_w IS NULL AND power IS NOT NULL;
  END IF;
END $$;

-- 2. Add cost column if missing (ESP posts "cost" for historical sync)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'energy_readings'
      AND column_name  = 'cost'
  ) THEN
    ALTER TABLE public.energy_readings ADD COLUMN cost FLOAT;
  END IF;
END $$;

-- 3. Add valid column if missing (ESP posts boolean "valid" field)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'energy_readings'
      AND column_name  = 'valid'
  ) THEN
    ALTER TABLE public.energy_readings ADD COLUMN valid BOOLEAN DEFAULT TRUE;
  END IF;
END $$;

-- 3b. Add GPS columns if missing (sent when GPS is enabled on device)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'energy_readings'
      AND column_name  = 'latitude'
  ) THEN
    ALTER TABLE public.energy_readings ADD COLUMN latitude  DOUBLE PRECISION;
    ALTER TABLE public.energy_readings ADD COLUMN longitude DOUBLE PRECISION;
    ALTER TABLE public.energy_readings ADD COLUMN altitude  DOUBLE PRECISION;
    ALTER TABLE public.energy_readings ADD COLUMN satellites INTEGER;
  END IF;
END $$;

-- 4. Add location column to devices if missing (needed for cluster grouping)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'devices'
      AND column_name  = 'location'
  ) THEN
    ALTER TABLE public.devices ADD COLUMN location TEXT DEFAULT 'Lusaka, Zambia';
  END IF;
END $$;

-- 4. Create device_config table if missing (admin price/power settings)
CREATE TABLE IF NOT EXISTS public.device_config (
  device_id     TEXT        PRIMARY KEY,
  price_per_kwh FLOAT       NOT NULL DEFAULT 1.87,
  max_power_w   FLOAT       NOT NULL DEFAULT 3000,
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.device_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon all device_config" ON public.device_config;
CREATE POLICY "anon all device_config" ON public.device_config USING (true) WITH CHECK (true);

-- 5. Create admin_notifications table if missing
CREATE TABLE IF NOT EXISTS public.admin_notifications (
  id               BIGSERIAL   PRIMARY KEY,
  title            TEXT        NOT NULL,
  message          TEXT        NOT NULL,
  severity         TEXT        NOT NULL DEFAULT 'info',
  target_device_id TEXT,
  expires_at       TIMESTAMPTZ,
  acknowledged     BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon all admin_notifications" ON public.admin_notifications;
CREATE POLICY "anon all admin_notifications" ON public.admin_notifications USING (true) WITH CHECK (true);

-- 6. Ensure anon INSERT is allowed on energy_readings (in case RLS is blocking)
DROP POLICY IF EXISTS "anon insert energy_readings" ON public.energy_readings;
CREATE POLICY "anon insert energy_readings" ON public.energy_readings
  FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "anon read energy_readings" ON public.energy_readings;
CREATE POLICY "anon read energy_readings" ON public.energy_readings
  FOR SELECT USING (true);

-- 7. Ensure anon upsert is allowed on devices
DROP POLICY IF EXISTS "anon read devices"   ON public.devices;
DROP POLICY IF EXISTS "anon upsert devices" ON public.devices;
DROP POLICY IF EXISTS "anon update devices" ON public.devices;
CREATE POLICY "anon read devices"   ON public.devices FOR SELECT USING (true);
CREATE POLICY "anon upsert devices" ON public.devices FOR INSERT WITH CHECK (true);
CREATE POLICY "anon update devices" ON public.devices FOR UPDATE USING (true);

-- 8. Add index on power_w for faster aggregations
CREATE INDEX IF NOT EXISTS idx_er_power_w ON public.energy_readings(power_w);

-- 9. Recreate raw_readings view to use power_w column directly
--    (previously aliased "power AS power_w"; now power_w is the real column)
CREATE OR REPLACE VIEW public.raw_readings AS
SELECT
  id,
  device_id,
  device_name,
  COALESCE(timestamp, created_at) AS timestamp,
  voltage,
  current,
  COALESCE(power_w, power)        AS power_w,
  energy                          AS energy_kwh,
  power_factor,
  frequency,
  battery_voltage,
  cost,
  created_at
FROM public.energy_readings;

-- 10. Recreate daily_aggregates view to use power_w
CREATE OR REPLACE VIEW public.daily_aggregates AS
SELECT
  device_id,
  DATE(COALESCE(timestamp, created_at))       AS date,
  SUM(energy)                                 AS total_energy_kwh,
  AVG(COALESCE(power_w, power))               AS avg_power_w,
  MAX(COALESCE(power_w, power))               AS peak_power_w,
  MIN(COALESCE(power_w, power))               AS min_power_w,
  COUNT(*)                                    AS reading_count
FROM public.energy_readings
GROUP BY device_id, DATE(COALESCE(timestamp, created_at));

-- Grant anon access to the views
GRANT SELECT ON public.raw_readings    TO anon;
GRANT SELECT ON public.daily_aggregates TO anon;
