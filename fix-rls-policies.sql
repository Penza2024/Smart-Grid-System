-- Fix RLS Policies for PostgREST
-- Enable anon role to read all public tables

-- ============================================================================
-- USERS TABLE - Allow anon to read
-- ============================================================================
DROP POLICY IF EXISTS "Allow anon to read users" ON public.users;
CREATE POLICY "Allow anon to read users" ON public.users
  FOR SELECT
  USING (true);

-- ============================================================================
-- DEVICES TABLE - Allow anon to read
-- ============================================================================
DROP POLICY IF EXISTS "Allow anon to read devices" ON public.devices;
CREATE POLICY "Allow anon to read devices" ON public.devices
  FOR SELECT
  USING (true);

-- ============================================================================
-- RAW_READINGS TABLE - Allow anon to read
-- ============================================================================
DROP POLICY IF EXISTS "Allow anon to read raw_readings" ON public.raw_readings;
CREATE POLICY "Allow anon to read raw_readings" ON public.raw_readings
  FOR SELECT
  USING (true);

-- ============================================================================
-- ENERGY_PRICES TABLE - Allow anon to read
-- ============================================================================
DROP POLICY IF EXISTS "Allow anon to read energy_prices" ON public.energy_prices;
CREATE POLICY "Allow anon to read energy_prices" ON public.energy_prices
  FOR SELECT
  USING (true);

-- ============================================================================
-- DAILY_AGGREGATES TABLE - Allow anon to read
-- ============================================================================
DROP POLICY IF EXISTS "Allow anon to read daily_aggregates" ON public.daily_aggregates;
CREATE POLICY "Allow anon to read daily_aggregates" ON public.daily_aggregates
  FOR SELECT
  USING (true);

-- ============================================================================
-- ALERTS TABLE - Allow anon to read
-- ============================================================================
DROP POLICY IF EXISTS "Allow anon to read alerts" ON public.alerts;
CREATE POLICY "Allow anon to read alerts" ON public.alerts
  FOR SELECT
  USING (true);

-- ============================================================================
-- NOTIFICATIONS_LOG TABLE - Allow anon to read
-- ============================================================================
DROP POLICY IF EXISTS "Allow anon to read notifications_log" ON public.notifications_log;
CREATE POLICY "Allow anon to read notifications_log" ON public.notifications_log
  FOR SELECT
  USING (true);

-- ============================================================================
-- GRANT PERMISSIONS TO ANON ROLE
-- ============================================================================
GRANT USAGE ON SCHEMA public TO anon;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
GRANT SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;

-- Verify policies were created
SELECT tablename, policyname FROM pg_policies WHERE schemaname = 'public' ORDER BY tablename;
