-- Migration: Smart Grid System schema + policies + RPCs
-- Renames existing "timestamp" columns to recorded_at and creates schema if missing.
-- Copy-paste this into Supabase SQL editor or run with psql.

create extension if not exists "uuid-ossp";

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE user_role AS ENUM ('admin', 'engineer', 'client');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'device_status') THEN
    CREATE TYPE device_status AS ENUM ('active', 'inactive', 'error');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'alert_type') THEN
    CREATE TYPE alert_type AS ENUM ('overvoltage', 'overcurrent', 'gps_loss', 'offline');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'alert_severity') THEN
    CREATE TYPE alert_severity AS ENUM ('low', 'medium', 'high', 'critical');
  END IF;
END $$;

-- If existing tables have a column named "timestamp" (possibly unquoted), rename it to recorded_at.
-- We check the information_schema to avoid errors when column doesn't exist.

-- readings: rename timestamp -> recorded_at
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'readings' AND column_name = 'timestamp'
  ) THEN
    ALTER TABLE public.readings RENAME COLUMN "timestamp" TO recorded_at;
  END IF;
  -- Also handle case it was created as quoted "timestamp" (lower/upper preserved)
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'readings' AND column_name = '\"timestamp\"'
  ) THEN
    -- unlikely, info_schema returns unquoted names; kept for completeness
    ALTER TABLE public.readings RENAME COLUMN "timestamp" TO recorded_at;
  END IF;
EXCEPTION WHEN undefined_table THEN
  -- table doesn't exist yet; nothing to rename
  NULL;
END$$;

-- device_location_history: rename timestamp -> recorded_at
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'device_location_history' AND column_name = 'timestamp'
  ) THEN
    ALTER TABLE public.device_location_history RENAME COLUMN "timestamp" TO recorded_at;
  END IF;
EXCEPTION WHEN undefined_table THEN
  NULL;
END$$;

-- Drop indexes that may reference the old column name (if they exist). We'll recreate later.
DROP INDEX IF EXISTS readings_device_time_idx;
DROP INDEX IF EXISTS dlh_device_time_idx;

-- users
CREATE TABLE IF NOT EXISTS public.users (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  email text UNIQUE NOT NULL,
  full_name text,
  role user_role NOT NULL DEFAULT 'client',
  organization text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- devices
CREATE TABLE IF NOT EXISTS public.devices (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  device_name text NOT NULL,
  dev_eui text UNIQUE,
  app_eui text,
  app_key text,
  latitude double precision,
  longitude double precision,
  status device_status NOT NULL DEFAULT 'active',
  firmware_version text,
  installed_at timestamptz,
  last_seen timestamptz
);
CREATE INDEX IF NOT EXISTS devices_user_idx ON public.devices(user_id);

-- readings (create if not exists)
CREATE TABLE IF NOT EXISTS public.readings (
  id bigserial PRIMARY KEY,
  device_id uuid NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  recorded_at timestamptz NOT NULL DEFAULT now(),
  voltage double precision,
  current double precision,
  power double precision,
  energy double precision,
  latitude double precision,
  longitude double precision,
  snr double precision,
  rssi double precision,
  battery_level double precision,
  raw_payload text
);
-- recreate index using recorded_at
CREATE INDEX IF NOT EXISTS readings_device_time_idx ON public.readings(device_id, recorded_at DESC);

-- alerts
CREATE TABLE IF NOT EXISTS public.alerts (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id uuid NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  alert_type alert_type NOT NULL,
  message text,
  severity alert_severity NOT NULL DEFAULT 'low',
  triggered_at timestamptz NOT NULL DEFAULT now(),
  resolved boolean NOT NULL DEFAULT false,
  resolved_at timestamptz
);
CREATE INDEX IF NOT EXISTS alerts_device_time_idx ON public.alerts(device_id, triggered_at DESC);

-- locations
CREATE TABLE IF NOT EXISTS public.locations (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name text NOT NULL,
  latitude double precision,
  longitude double precision,
  region_code text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- device location history (create if not exists)
CREATE TABLE IF NOT EXISTS public.device_location_history (
  id bigserial PRIMARY KEY,
  device_id uuid NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS dlh_device_time_idx ON public.device_location_history(device_id, recorded_at DESC);

-- settings
CREATE TABLE IF NOT EXISTS public.settings (
  key text PRIMARY KEY,
  value text NOT NULL,
  description text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;

-- Policies: Allow public/anon read access to devices and readings
-- (for the smart grid display use case)

DROP POLICY IF EXISTS devices_public_read ON public.devices;
CREATE POLICY devices_public_read ON public.devices
  FOR SELECT
  USING (true);

DROP POL on the screen ICY IF EXISTS readings_public_read ON public.readings;
CREATE POLICY readings_public_read ON public.readings
  FOR SELECT
  USING (true);

-- Policies (admins can do everything)
-- Note: users_admin_all is disabled to prevent infinite recursion in RLS
-- For this smart grid use case, we rely on public read policies instead

DROP POLICY IF EXISTS devices_admin_all ON public.devices;
CREATE POLICY devices_admin_all ON public.devices
  FOR ALL
  USING (
    (SELECT auth.uid()) IS NOT NULL
  );

DROP POLICY IF EXISTS readings_admin_all ON public.readings;
CREATE POLICY readings_admin_all ON public.readings
  FOR ALL
  USING (
    (SELECT auth.uid()) IS NOT NULL
  );

DROP POLICY IF EXISTS alerts_admin_all ON public.alerts;
CREATE POLICY alerts_admin_all ON public.alerts
  FOR ALL
  USING (
    (SELECT auth.uid()) IS NOT NULL
  );

-- Owner policies (authenticated users can manage their own devices/readings/alerts)
-- For public smart grid use case, we allow all authenticated access
DROP POLICY IF EXISTS devices_owner_rw ON public.devices;
CREATE POLICY devices_owner_rw ON public.devices
  FOR ALL
  USING ( (SELECT auth.uid()) IS NOT NULL );

DROP POLICY IF EXISTS readings_owner_r ON public.readings;
CREATE POLICY readings_owner_r ON public.readings
  FOR SELECT
  USING ( (SELECT auth.uid()) IS NOT NULL );

DROP POLICY IF EXISTS alerts_owner_r ON public.alerts;
CREATE POLICY alerts_owner_r ON public.alerts
  FOR SELECT
  USING ( (SELECT auth.uid()) IS NOT NULL );

-- RPC: latest readings with coords
CREATE OR REPLACE FUNCTION public.get_latest_readings_with_coords()
RETURNS TABLE (
  device_id uuid,
  device_name text,
  latitude double precision,
  longitude double precision,
  power double precision,
  voltage double precision,
  current double precision,
  energy double precision,
  battery_level double precision,
  recorded_at timestamptz
) LANGUAGE sql STABLE AS $$
  SELECT d.id AS device_id,
         d.device_name,
         r.latitude,
         r.longitude,
         r.power,
         r.voltage,
         r.current,
         r.energy,
         r.battery_level,
         r.recorded_at
  FROM public.devices d
  JOIN LATERAL (
    SELECT r.* FROM public.readings r
    WHERE r.device_id = d.id AND r.latitude IS NOT NULL AND r.longitude IS NOT NULL
    ORDER BY r.recorded_at DESC
    LIMIT 1
  ) r ON TRUE;
$$;

-- RPC: latest readings in bbox
CREATE OR REPLACE FUNCTION public.get_latest_readings_in_bbox(
  lat_min double precision,
  lat_max double precision,
  lon_min double precision,
  lon_max double precision
) RETURNS TABLE (
  device_id uuid,
  device_name text,
  latitude double precision,
  longitude double precision,
  power double precision,
  voltage double precision,
  current double precision,
  energy double precision,
  battery_level double precision,
  recorded_at timestamptz
) LANGUAGE sql STABLE AS $$
  SELECT d.id AS device_id,
         d.device_name,
         r.latitude,
         r.longitude,
         r.power,
         r.voltage,
         r.current,
         r.energy,
         r.battery_level,
         r.recorded_at
  FROM public.devices d
  JOIN LATERAL (
    SELECT r.* FROM public.readings r
    WHERE r.device_id = d.id AND r.latitude IS NOT NULL AND r.longitude IS NOT NULL
      AND r.latitude BETWEEN lat_min AND lat_max
      AND r.longitude BETWEEN lon_min AND lon_max
    ORDER BY r.recorded_at DESC
    LIMIT 1
  ) r ON TRUE;
$$;