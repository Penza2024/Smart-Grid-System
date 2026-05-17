-- ============================================================================
-- FIX SENSOR MAP - RLS POLICIES
-- This script fixes Row Level Security policies to allow sensor data access
-- ============================================================================

-- ============================================================================
-- STEP 1: DISABLE RLS TEMPORARILY FOR TESTING
-- (Only do this if you want to test without RLS)
-- ============================================================================

-- Uncomment these lines if you want to disable RLS for testing:
-- ALTER TABLE public.devices DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.raw_readings DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.daily_aggregates DISABLE ROW LEVEL SECURITY;

-- ============================================================================
-- STEP 2: CREATE PROPER RLS POLICIES FOR AUTHENTICATED USERS
-- ============================================================================

-- Enable RLS on tables
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.raw_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_aggregates ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- DEVICES TABLE POLICIES
-- ============================================================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow authenticated users to read devices" ON public.devices;
DROP POLICY IF EXISTS "Allow users to read own devices" ON public.devices;
DROP POLICY IF EXISTS "Allow all authenticated to read devices" ON public.devices;

-- Create new policy: Allow all authenticated users to read all devices
CREATE POLICY "Allow authenticated users to read all devices" ON public.devices
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Create policy: Allow users to insert their own devices
CREATE POLICY "Allow users to insert own devices" ON public.devices
  FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Create policy: Allow users to update their own devices
CREATE POLICY "Allow users to update own devices" ON public.devices
  FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================================================
-- RAW_READINGS TABLE POLICIES
-- ============================================================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow authenticated users to read raw_readings" ON public.raw_readings;
DROP POLICY IF EXISTS "Allow users to read own device readings" ON public.raw_readings;
DROP POLICY IF EXISTS "Allow all authenticated to read readings" ON public.raw_readings;

-- Create new policy: Allow all authenticated users to read all readings
CREATE POLICY "Allow authenticated users to read all readings" ON public.raw_readings
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Create policy: Allow users to insert readings for their devices
CREATE POLICY "Allow users to insert readings for own devices" ON public.raw_readings
  FOR INSERT
  WITH CHECK (
    device_id IN (
      SELECT id FROM public.devices WHERE user_id = auth.uid()
    )
  );

-- ============================================================================
-- DAILY_AGGREGATES TABLE POLICIES
-- ============================================================================

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow authenticated users to read daily_aggregates" ON public.daily_aggregates;
DROP POLICY IF EXISTS "Allow users to read own device aggregates" ON public.daily_aggregates;
DROP POLICY IF EXISTS "Allow all authenticated to read aggregates" ON public.daily_aggregates;

-- Create new policy: Allow all authenticated users to read all aggregates
CREATE POLICY "Allow authenticated users to read all aggregates" ON public.daily_aggregates
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Create policy: Allow users to insert aggregates for their devices
CREATE POLICY "Allow users to insert aggregates for own devices" ON public.daily_aggregates
  FOR INSERT
  WITH CHECK (
    device_id IN (
      SELECT id FROM public.devices WHERE user_id = auth.uid()
    )
  );

-- ============================================================================
-- VERIFY POLICIES
-- ============================================================================

-- Check devices policies
SELECT tablename, policyname, permissive, roles, qual, with_check
FROM pg_policies
WHERE tablename = 'devices'
ORDER BY tablename, policyname;

-- Check raw_readings policies
SELECT tablename, policyname, permissive, roles, qual, with_check
FROM pg_policies
WHERE tablename = 'raw_readings'
ORDER BY tablename, policyname;

-- Check daily_aggregates policies
SELECT tablename, policyname, permissive, roles, qual, with_check
FROM pg_policies
WHERE tablename = 'daily_aggregates'
ORDER BY tablename, policyname;

-- ============================================================================
-- TEST DATA ACCESS
-- ============================================================================

-- Test 1: Count devices
SELECT COUNT(*) as device_count FROM public.devices WHERE location LIKE '%Lusaka%';

-- Test 2: Count readings
SELECT COUNT(*) as reading_count FROM public.raw_readings 
WHERE device_id IN (SELECT id FROM public.devices WHERE location LIKE '%Lusaka%');

-- Test 3: Count aggregates
SELECT COUNT(*) as aggregate_count FROM public.daily_aggregates 
WHERE device_id IN (SELECT id FROM public.devices WHERE location LIKE '%Lusaka%');

-- Test 4: Sample device with readings
SELECT 
  d.id,
  d.name,
  d.location,
  d.latitude,
  d.longitude,
  COUNT(rr.id) as reading_count,
  COUNT(da.id) as aggregate_count
FROM public.devices d
LEFT JOIN public.raw_readings rr ON d.id = rr.device_id
LEFT JOIN public.daily_aggregates da ON d.id = da.device_id
WHERE d.location LIKE '%Lusaka%'
GROUP BY d.id, d.name, d.location, d.latitude, d.longitude
LIMIT 5;

-- ============================================================================
-- NOTES
-- ============================================================================

-- If you still can't see data:
-- 1. Make sure you're logged in as an authenticated user
-- 2. Check that your user has the 'authenticated' role
-- 3. Verify the seed data was inserted correctly
-- 4. Check browser console for specific error messages
-- 5. Try disabling RLS temporarily to test

-- To disable RLS for testing (NOT recommended for production):
-- ALTER TABLE public.devices DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.raw_readings DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.daily_aggregates DISABLE ROW LEVEL SECURITY;

-- To re-enable RLS:
-- ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.raw_readings ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE public.daily_aggregates ENABLE ROW LEVEL SECURITY;
