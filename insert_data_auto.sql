-- Smart Grid System - Auto Data Insertion
-- This script automatically inserts test data without needing to copy/paste IDs

-- Step 1: Create device if it doesn't exist
INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude)
SELECT id, 'Test Meter', 'TEST-001', 'Test Location', -15.3875, 28.3228
FROM public.users
WHERE email = 'admin@smartgrid.local'
ON CONFLICT DO NOTHING;

-- Step 2: Insert 24 hours of test readings
WITH device_id AS (
  SELECT id FROM public.devices WHERE name = 'Test Meter' LIMIT 1
)
INSERT INTO public.raw_readings (device_id, voltage, current, power_w, energy_kwh, power_factor, frequency, timestamp)
SELECT 
  (SELECT id FROM device_id),
  230.5 + (random() - 0.5) * 2,
  5.2 + (random() - 0.5) * 0.5,
  1196 + (random() - 0.5) * 100,
  24.5 + (random() - 0.5) * 2,
  0.98,
  50.0,
  NOW() - INTERVAL '23 hours'
UNION ALL SELECT (SELECT id FROM device_id), 231.2 + (random() - 0.5) * 2, 5.1 + (random() - 0.5) * 0.5, 1180 + (random() - 0.5) * 100, 24.6 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '22 hours'
UNION ALL SELECT (SELECT id FROM device_id), 229.8 + (random() - 0.5) * 2, 5.3 + (random() - 0.5) * 0.5, 1210 + (random() - 0.5) * 100, 24.4 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '21 hours'
UNION ALL SELECT (SELECT id FROM device_id), 230.1 + (random() - 0.5) * 2, 5.2 + (random() - 0.5) * 0.5, 1195 + (random() - 0.5) * 100, 24.5 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '20 hours'
UNION ALL SELECT (SELECT id FROM device_id), 230.9 + (random() - 0.5) * 2, 5.1 + (random() - 0.5) * 0.5, 1185 + (random() - 0.5) * 100, 24.6 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '19 hours'
UNION ALL SELECT (SELECT id FROM device_id), 230.3 + (random() - 0.5) * 2, 5.2 + (random() - 0.5) * 0.5, 1200 + (random() - 0.5) * 100, 24.5 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '18 hours'
UNION ALL SELECT (SELECT id FROM device_id), 231.0 + (random() - 0.5) * 2, 5.0 + (random() - 0.5) * 0.5, 1170 + (random() - 0.5) * 100, 24.7 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '17 hours'
UNION ALL SELECT (SELECT id FROM device_id), 229.5 + (random() - 0.5) * 2, 5.4 + (random() - 0.5) * 0.5, 1220 + (random() - 0.5) * 100, 24.3 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '16 hours'
UNION ALL SELECT (SELECT id FROM device_id), 230.7 + (random() - 0.5) * 2, 5.1 + (random() - 0.5) * 0.5, 1190 + (random() - 0.5) * 100, 24.6 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '15 hours'
UNION ALL SELECT (SELECT id FROM device_id), 230.2 + (random() - 0.5) * 2, 5.2 + (random() - 0.5) * 0.5, 1205 + (random() - 0.5) * 100, 24.4 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '14 hours'
UNION ALL SELECT (SELECT id FROM device_id), 231.1 + (random() - 0.5) * 2, 5.0 + (random() - 0.5) * 0.5, 1175 + (random() - 0.5) * 100, 24.7 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '13 hours'
UNION ALL SELECT (SELECT id FROM device_id), 229.9 + (random() - 0.5) * 2, 5.3 + (random() - 0.5) * 0.5, 1215 + (random() - 0.5) * 100, 24.3 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '12 hours'
UNION ALL SELECT (SELECT id FROM device_id), 230.4 + (random() - 0.5) * 2, 5.2 + (random() - 0.5) * 0.5, 1200 + (random() - 0.5) * 100, 24.5 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '11 hours'
UNION ALL SELECT (SELECT id FROM device_id), 230.8 + (random() - 0.5) * 2, 5.1 + (random() - 0.5) * 0.5, 1185 + (random() - 0.5) * 100, 24.6 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '10 hours'
UNION ALL SELECT (SELECT id FROM device_id), 229.6 + (random() - 0.5) * 2, 5.4 + (random() - 0.5) * 0.5, 1225 + (random() - 0.5) * 100, 24.2 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '9 hours'
UNION ALL SELECT (SELECT id FROM device_id), 230.5 + (random() - 0.5) * 2, 5.2 + (random() - 0.5) * 0.5, 1195 + (random() - 0.5) * 100, 24.5 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '8 hours'
UNION ALL SELECT (SELECT id FROM device_id), 231.2 + (random() - 0.5) * 2, 5.0 + (random() - 0.5) * 0.5, 1170 + (random() - 0.5) * 100, 24.7 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '7 hours'
UNION ALL SELECT (SELECT id FROM device_id), 230.0 + (random() - 0.5) * 2, 5.3 + (random() - 0.5) * 0.5, 1210 + (random() - 0.5) * 100, 24.4 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '6 hours'
UNION ALL SELECT (SELECT id FROM device_id), 230.6 + (random() - 0.5) * 2, 5.2 + (random() - 0.5) * 0.5, 1200 + (random() - 0.5) * 100, 24.5 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '5 hours'
UNION ALL SELECT (SELECT id FROM device_id), 231.0 + (random() - 0.5) * 2, 5.1 + (random() - 0.5) * 0.5, 1180 + (random() - 0.5) * 100, 24.6 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '4 hours'
UNION ALL SELECT (SELECT id FROM device_id), 229.8 + (random() - 0.5) * 2, 5.3 + (random() - 0.5) * 0.5, 1220 + (random() - 0.5) * 100, 24.3 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '3 hours'
UNION ALL SELECT (SELECT id FROM device_id), 230.3 + (random() - 0.5) * 2, 5.2 + (random() - 0.5) * 0.5, 1205 + (random() - 0.5) * 100, 24.4 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '2 hours'
UNION ALL SELECT (SELECT id FROM device_id), 230.9 + (random() - 0.5) * 2, 5.1 + (random() - 0.5) * 0.5, 1190 + (random() - 0.5) * 100, 24.6 + (random() - 0.5) * 2, 0.98, 50.0, NOW() - INTERVAL '1 hour'
UNION ALL SELECT (SELECT id FROM device_id), 230.5 + (random() - 0.5) * 2, 5.2 + (random() - 0.5) * 0.5, 1196 + (random() - 0.5) * 100, 24.5 + (random() - 0.5) * 2, 0.98, 50.0, NOW();

-- Step 3: Verify
SELECT COUNT(*) as total_readings FROM public.raw_readings;
SELECT * FROM public.raw_readings ORDER BY timestamp DESC LIMIT 5;
