-- Smart Grid System - Remote Supabase Migration
-- Run this in your Supabase SQL Editor to set up the complete schema with RLS

-- ============================================================================
-- ENABLE REQUIRED EXTENSIONS
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- USERS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS users_email_idx ON public.users(email);

-- ============================================================================
-- DEVICES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.devices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  device_eui TEXT UNIQUE,
  location TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS devices_user_id_idx ON public.devices(user_id);
CREATE INDEX IF NOT EXISTS devices_device_eui_idx ON public.devices(device_eui);

-- ============================================================================
-- RAW READINGS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.raw_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  voltage DOUBLE PRECISION,
  current DOUBLE PRECISION,
  power_w DOUBLE PRECISION,
  energy_kwh DOUBLE PRECISION,
  power_factor DOUBLE PRECISION,
  frequency DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS raw_readings_device_timestamp_idx ON public.raw_readings(device_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS raw_readings_timestamp_idx ON public.raw_readings(timestamp DESC);

-- ============================================================================
-- ENERGY PRICES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.energy_prices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  price_per_kwh_zmw DOUBLE PRECISION NOT NULL,
  tariff_type TEXT DEFAULT 'residential',
  source_api TEXT DEFAULT 'zesco_api',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS energy_prices_timestamp_idx ON public.energy_prices(timestamp DESC);

-- Insert initial price (fallback)
INSERT INTO public.energy_prices (price_per_kwh_zmw, tariff_type, source_api)
VALUES (1.25, 'residential', 'fallback')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- DAILY AGGREGATES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.daily_aggregates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  total_kwh DOUBLE PRECISION,
  peak_power DOUBLE PRECISION,
  avg_power DOUBLE PRECISION,
  cost_estimated DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(device_id, date)
);

CREATE INDEX IF NOT EXISTS daily_agg_device_date_idx ON public.daily_aggregates(device_id, date DESC);
CREATE INDEX IF NOT EXISTS daily_agg_date_idx ON public.daily_aggregates(date DESC);

-- ============================================================================
-- NOTIFICATIONS LOG TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.notifications_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  device_id UUID REFERENCES public.devices(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS notifications_user_id_idx ON public.notifications_log(user_id);
CREATE INDEX IF NOT EXISTS notifications_device_id_idx ON public.notifications_log(device_id);
CREATE INDEX IF NOT EXISTS notifications_created_at_idx ON public.notifications_log(created_at DESC);

-- ============================================================================
-- ALERTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL,
  severity TEXT DEFAULT 'warning',
  message TEXT NOT NULL,
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS alerts_device_id_idx ON public.alerts(device_id);
CREATE INDEX IF NOT EXISTS alerts_created_at_idx ON public.alerts(created_at DESC);

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.raw_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_aggregates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.energy_prices ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================================

-- USERS TABLE
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (id = auth.uid());

DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (id = auth.uid());

-- DEVICES TABLE
DROP POLICY IF EXISTS "Users can view own devices" ON public.devices;
CREATE POLICY "Users can view own devices" ON public.devices
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can insert own devices" ON public.devices;
CREATE POLICY "Users can insert own devices" ON public.devices
  FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update own devices" ON public.devices;
CREATE POLICY "Users can update own devices" ON public.devices
  FOR UPDATE USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can delete own devices" ON public.devices;
CREATE POLICY "Users can delete own devices" ON public.devices
  FOR DELETE USING (user_id = auth.uid());

-- RAW READINGS TABLE
DROP POLICY IF EXISTS "Users can view readings from own devices" ON public.raw_readings;
CREATE POLICY "Users can view readings from own devices" ON public.raw_readings
  FOR SELECT USING (
    device_id IN (
      SELECT id FROM public.devices WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert readings to own devices" ON public.raw_readings;
CREATE POLICY "Users can insert readings to own devices" ON public.raw_readings
  FOR INSERT WITH CHECK (
    device_id IN (
      SELECT id FROM public.devices WHERE user_id = auth.uid()
    )
  );

-- DAILY AGGREGATES TABLE
DROP POLICY IF EXISTS "Users can view aggregates from own devices" ON public.daily_aggregates;
CREATE POLICY "Users can view aggregates from own devices" ON public.daily_aggregates
  FOR SELECT USING (
    device_id IN (
      SELECT id FROM public.devices WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert aggregates for own devices" ON public.daily_aggregates;
CREATE POLICY "Users can insert aggregates for own devices" ON public.daily_aggregates
  FOR INSERT WITH CHECK (
    device_id IN (
      SELECT id FROM public.devices WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can update aggregates for own devices" ON public.daily_aggregates;
CREATE POLICY "Users can update aggregates for own devices" ON public.daily_aggregates
  FOR UPDATE USING (
    device_id IN (
      SELECT id FROM public.devices WHERE user_id = auth.uid()
    )
  );

-- NOTIFICATIONS LOG TABLE
DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications_log;
CREATE POLICY "Users can view own notifications" ON public.notifications_log
  FOR SELECT USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can insert own notifications" ON public.notifications_log;
CREATE POLICY "Users can insert own notifications" ON public.notifications_log
  FOR INSERT WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications_log;
CREATE POLICY "Users can update own notifications" ON public.notifications_log
  FOR UPDATE USING (user_id = auth.uid());

-- ALERTS TABLE
DROP POLICY IF EXISTS "Users can view alerts from own devices" ON public.alerts;
CREATE POLICY "Users can view alerts from own devices" ON public.alerts
  FOR SELECT USING (
    device_id IN (
      SELECT id FROM public.devices WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert alerts for own devices" ON public.alerts;
CREATE POLICY "Users can insert alerts for own devices" ON public.alerts
  FOR INSERT WITH CHECK (
    device_id IN (
      SELECT id FROM public.devices WHERE user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can update alerts for own devices" ON public.alerts;
CREATE POLICY "Users can update alerts for own devices" ON public.alerts
  FOR UPDATE USING (
    device_id IN (
      SELECT id FROM public.devices WHERE user_id = auth.uid()
    )
  );

-- ENERGY PRICES TABLE - Allow all authenticated users to read
DROP POLICY IF EXISTS "Authenticated users can view energy prices" ON public.energy_prices;
CREATE POLICY "Authenticated users can view energy prices" ON public.energy_prices
  FOR SELECT USING (auth.role() = 'authenticated');

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================

GRANT USAGE ON SCHEMA public TO authenticated, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated, anon;

-- ============================================================================
-- VIEWS
-- ============================================================================

DROP VIEW IF EXISTS public.device_summary CASCADE;
CREATE OR REPLACE VIEW public.device_summary AS
SELECT
  d.id,
  d.name,
  d.location,
  COUNT(r.id) as reading_count,
  MAX(r.timestamp) as last_reading,
  AVG(r.power_w) as avg_power,
  MAX(r.power_w) as peak_power,
  SUM(r.energy_kwh) as total_energy
FROM public.devices d
LEFT JOIN public.raw_readings r ON d.id = r.device_id
GROUP BY d.id, d.name, d.location;

DROP VIEW IF EXISTS public.alert_summary CASCADE;
CREATE OR REPLACE VIEW public.alert_summary AS
SELECT
  d.id,
  d.name,
  COUNT(a.id) as total_alerts,
  COUNT(CASE WHEN a.resolved = FALSE THEN 1 END) as open_alerts,
  MAX(a.created_at) as latest_alert
FROM public.devices d
LEFT JOIN public.alerts a ON d.id = a.device_id
GROUP BY d.id, d.name;

-- ============================================================================
-- VERIFICATION
-- ============================================================================

-- Verify all tables exist
SELECT 
  tablename,
  (SELECT count(*) FROM information_schema.table_constraints WHERE table_name = tablename AND constraint_type = 'PRIMARY KEY') as has_pk
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- Verify RLS is enabled
SELECT 
  tablename,
  rowsecurity
FROM pg_tables 
WHERE schemaname = 'public' 
ORDER BY tablename;

-- Verify policies exist
SELECT 
  tablename,
  policyname,
  cmd
FROM pg_policies 
WHERE schemaname = 'public' 
ORDER BY tablename, policyname;
