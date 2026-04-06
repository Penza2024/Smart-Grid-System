-- Fix RLS policies for devices table to allow anon role to read

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow anon to read devices" ON devices;
DROP POLICY IF EXISTS "Allow users to read own devices" ON devices;

-- Enable RLS
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;

-- Create policy to allow anon role to read all devices
CREATE POLICY "Allow anon to read devices"
ON devices
FOR SELECT
TO anon
USING (true);

-- Create policy to allow authenticated users to read their own devices
CREATE POLICY "Allow users to read own devices"
ON devices
FOR SELECT
TO authenticated
USING (true);

-- Grant permissions to anon role
GRANT SELECT ON devices TO anon;
GRANT SELECT ON raw_readings TO anon;
GRANT SELECT ON daily_aggregates TO anon;
GRANT SELECT ON current_energy_price TO anon;

-- Verify policies
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE tablename IN ('devices', 'raw_readings', 'daily_aggregates', 'current_energy_price')
ORDER BY tablename, policyname;
