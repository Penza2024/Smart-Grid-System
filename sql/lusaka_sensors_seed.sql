-- ============================================================================
-- LUSAKA SENSOR SEED DATA
-- Multiple sensors across 5 different areas in Lusaka
-- ============================================================================

-- Clear existing test data (optional)
-- DELETE FROM public.raw_readings WHERE device_id IN (SELECT id FROM public.devices WHERE location LIKE '%Lusaka%');
-- DELETE FROM public.daily_aggregates WHERE device_id IN (SELECT id FROM public.devices WHERE location LIKE '%Lusaka%');
-- DELETE FROM public.devices WHERE location LIKE '%Lusaka%';

-- ============================================================================
-- CREATE TEST USERS FOR LUSAKA AREAS
-- ============================================================================

INSERT INTO public.users (email, name) VALUES
  ('area1_manager@zesco.zm', 'Area 1 Manager - Lusaka Central'),
  ('area2_manager@zesco.zm', 'Area 2 Manager - Lusaka North'),
  ('area3_manager@zesco.zm', 'Area 3 Manager - Lusaka South'),
  ('area4_manager@zesco.zm', 'Area 4 Manager - Lusaka East'),
  ('area5_manager@zesco.zm', 'Area 5 Manager - Lusaka West')
ON CONFLICT (email) DO NOTHING;

-- ============================================================================
-- AREA 1: LUSAKA CENTRAL (CBD) - Downtown Lusaka
-- Coordinates: -15.3875, 28.3228
-- ============================================================================

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'Central-Sensor-01', 'CENTRAL-001', 'Lusaka Central - Main Street', -15.3875, 28.3228
FROM public.users WHERE email = 'area1_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'Central-Sensor-02', 'CENTRAL-002', 'Lusaka Central - Finance Park', -15.3880, 28.3235
FROM public.users WHERE email = 'area1_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'Central-Sensor-03', 'CENTRAL-003', 'Lusaka Central - Government Complex', -15.3870, 28.3220
FROM public.users WHERE email = 'area1_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'Central-Sensor-04', 'CENTRAL-004', 'Lusaka Central - Shopping District', -15.3885, 28.3240
FROM public.users WHERE email = 'area1_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

-- ============================================================================
-- AREA 2: LUSAKA NORTH - Northmead, Kabulonga
-- Coordinates: -15.3500, 28.3500
-- ============================================================================

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'North-Sensor-01', 'NORTH-001', 'Lusaka North - Northmead Industrial', -15.3500, 28.3500
FROM public.users WHERE email = 'area2_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'North-Sensor-02', 'NORTH-002', 'Lusaka North - Kabulonga Residential', -15.3480, 28.3520
FROM public.users WHERE email = 'area2_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'North-Sensor-03', 'NORTH-003', 'Lusaka North - University Area', -15.3520, 28.3480
FROM public.users WHERE email = 'area2_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'North-Sensor-04', 'NORTH-004', 'Lusaka North - Hospital District', -15.3510, 28.3510
FROM public.users WHERE email = 'area2_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'North-Sensor-05', 'NORTH-005', 'Lusaka North - Tech Park', -15.3490, 28.3530
FROM public.users WHERE email = 'area2_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

-- ============================================================================
-- AREA 3: LUSAKA SOUTH - Emmasdale, Woodlands
-- Coordinates: -15.4200, 28.3000
-- ============================================================================

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'South-Sensor-01', 'SOUTH-001', 'Lusaka South - Emmasdale Residential', -15.4200, 28.3000
FROM public.users WHERE email = 'area3_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'South-Sensor-02', 'SOUTH-002', 'Lusaka South - Woodlands Shopping', -15.4210, 28.3010
FROM public.users WHERE email = 'area3_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'South-Sensor-03', 'SOUTH-003', 'Lusaka South - Emmasdale Industrial', -15.4190, 28.2990
FROM public.users WHERE email = 'area3_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'South-Sensor-04', 'SOUTH-004', 'Lusaka South - Woodlands Residential', -15.4220, 28.3020
FROM public.users WHERE email = 'area3_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

-- ============================================================================
-- AREA 4: LUSAKA EAST - Chainama, Munali
-- Coordinates: -15.3900, 28.3800
-- ============================================================================

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'East-Sensor-01', 'EAST-001', 'Lusaka East - Chainama Residential', -15.3900, 28.3800
FROM public.users WHERE email = 'area4_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'East-Sensor-02', 'EAST-002', 'Lusaka East - Munali Industrial', -15.3910, 28.3810
FROM public.users WHERE email = 'area4_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'East-Sensor-03', 'EAST-003', 'Lusaka East - Chainama Market', -15.3890, 28.3790
FROM public.users WHERE email = 'area4_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'East-Sensor-04', 'EAST-004', 'Lusaka East - Munali Commercial', -15.3920, 28.3820
FROM public.users WHERE email = 'area4_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'East-Sensor-05', 'EAST-005', 'Lusaka East - Chainama Hospital', -15.3880, 28.3780
FROM public.users WHERE email = 'area4_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

-- ============================================================================
-- AREA 5: LUSAKA WEST - Lilayi, Kanyama
-- Coordinates: -15.3700, 28.2700
-- ============================================================================

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'West-Sensor-01', 'WEST-001', 'Lusaka West - Lilayi Residential', -15.3700, 28.2700
FROM public.users WHERE email = 'area5_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'West-Sensor-02', 'WEST-002', 'Lusaka West - Kanyama Industrial', -15.3710, 28.2710
FROM public.users WHERE email = 'area5_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'West-Sensor-03', 'WEST-003', 'Lusaka West - Lilayi Market', -15.3690, 28.2690
FROM public.users WHERE email = 'area5_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'West-Sensor-04', 'WEST-004', 'Lusaka West - Kanyama Commercial', -15.3720, 28.2720
FROM public.users WHERE email = 'area5_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude) 
SELECT id, 'West-Sensor-05', 'WEST-005', 'Lusaka West - Lilayi Substation', -15.3680, 28.2680
FROM public.users WHERE email = 'area5_manager@zesco.zm'
ON CONFLICT (device_eui) DO NOTHING;

-- ============================================================================
-- INSERT RAW READINGS FOR ALL SENSORS (Last 24 hours)
-- ============================================================================

-- Helper function to generate readings
DO $$
DECLARE
  v_device_id UUID;
  v_timestamp TIMESTAMPTZ;
  v_hour INT;
  v_base_power DOUBLE PRECISION;
  v_variation DOUBLE PRECISION;
BEGIN
  -- Loop through each device
  FOR v_device_id IN SELECT id FROM public.devices WHERE location LIKE '%Lusaka%' LOOP
    -- Generate readings for last 24 hours (every hour)
    FOR v_hour IN 0..23 LOOP
      v_timestamp := NOW() - INTERVAL '1 hour' * (23 - v_hour);
      
      -- Vary power based on time of day (peak hours 6-9am, 6-9pm)
      IF v_hour >= 6 AND v_hour <= 9 THEN
        v_base_power := 5000 + RANDOM() * 2000; -- Morning peak
      ELSIF v_hour >= 18 AND v_hour <= 21 THEN
        v_base_power := 6000 + RANDOM() * 2500; -- Evening peak
      ELSIF v_hour >= 22 OR v_hour <= 5 THEN
        v_base_power := 2000 + RANDOM() * 1000; -- Night low
      ELSE
        v_base_power := 3500 + RANDOM() * 1500; -- Day normal
      END IF;
      
      INSERT INTO public.raw_readings (
        device_id, timestamp, voltage, current, power_w, energy_kwh, 
        power_factor, frequency
      ) VALUES (
        v_device_id,
        v_timestamp,
        230 + (RANDOM() - 0.5) * 10, -- Voltage: 230V ± 5V
        v_base_power / 230, -- Current derived from power
        v_base_power, -- Power in watts
        v_base_power / 1000 / 60, -- Energy in kWh (per minute)
        0.95 + RANDOM() * 0.05, -- Power factor: 0.95-1.0
        50 + (RANDOM() - 0.5) * 0.5 -- Frequency: 50Hz ± 0.25Hz
      );
    END LOOP;
  END LOOP;
END $$;

-- ============================================================================
-- INSERT DAILY AGGREGATES FOR ALL SENSORS
-- ============================================================================

INSERT INTO public.daily_aggregates (device_id, date, total_kwh, peak_power, avg_power, cost_estimated)
SELECT 
  d.id,
  CURRENT_DATE,
  (SELECT SUM(energy_kwh) FROM public.raw_readings WHERE device_id = d.id AND DATE(timestamp) = CURRENT_DATE) * 60,
  (SELECT MAX(power_w) FROM public.raw_readings WHERE device_id = d.id AND DATE(timestamp) = CURRENT_DATE),
  (SELECT AVG(power_w) FROM public.raw_readings WHERE device_id = d.id AND DATE(timestamp) = CURRENT_DATE),
  (SELECT SUM(energy_kwh) FROM public.raw_readings WHERE device_id = d.id AND DATE(timestamp) = CURRENT_DATE) * 60 * 1.25
FROM public.devices d
WHERE d.location LIKE '%Lusaka%'
ON CONFLICT (device_id, date) DO UPDATE SET
  total_kwh = EXCLUDED.total_kwh,
  peak_power = EXCLUDED.peak_power,
  avg_power = EXCLUDED.avg_power,
  cost_estimated = EXCLUDED.cost_estimated;

-- ============================================================================
-- VERIFY DATA INSERTION
-- ============================================================================

SELECT 
  'Devices Created' as metric,
  COUNT(*) as count
FROM public.devices 
WHERE location LIKE '%Lusaka%'
UNION ALL
SELECT 
  'Raw Readings Created' as metric,
  COUNT(*) as count
FROM public.raw_readings 
WHERE device_id IN (SELECT id FROM public.devices WHERE location LIKE '%Lusaka%')
UNION ALL
SELECT 
  'Daily Aggregates Created' as metric,
  COUNT(*) as count
FROM public.daily_aggregates 
WHERE device_id IN (SELECT id FROM public.devices WHERE location LIKE '%Lusaka%');

