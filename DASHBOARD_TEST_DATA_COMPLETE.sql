-- ============================================================================
-- Dashboard Test Data - Complete Version
-- ============================================================================
-- This version properly handles the complete database schema
-- Includes users, devices, notifications, and prices
-- 
-- Connect to database:
--   psql -h localhost -U postgres -d postgres
--
-- Then paste these queries

-- ============================================================================
-- 1. CREATE TEST USER (if not exists)
-- ============================================================================

INSERT INTO public.users (email, name)
VALUES ('test@smartgrid.local', 'Test User')
ON CONFLICT (email) DO NOTHING;

-- Get the test user ID for use in subsequent queries
-- Store it in a variable for reference
\set test_user_id (SELECT id FROM public.users WHERE email = 'test@smartgrid.local' LIMIT 1)

-- ============================================================================
-- 2. CREATE TEST DEVICE (if not exists)
-- ============================================================================

INSERT INTO public.devices (user_id, name, device_eui, location)
SELECT id, 'Test Energy Monitor', 'ESP32-TEST-001', 'Test Location'
FROM public.users
WHERE email = 'test@smartgrid.local'
ON CONFLICT (device_eui) DO NOTHING;

-- ============================================================================
-- 3. INSERT TEST NOTIFICATIONS
-- ============================================================================

-- Get user ID for notifications
DO $$
DECLARE
  v_user_id UUID;
  v_device_id UUID;
BEGIN
  -- Get test user
  SELECT id INTO v_user_id FROM public.users WHERE email = 'test@smartgrid.local' LIMIT 1;
  
  -- Get test device
  SELECT id INTO v_device_id FROM public.devices WHERE device_eui = 'ESP32-TEST-001' LIMIT 1;
  
  IF v_user_id IS NOT NULL THEN
    -- Price alert notification
    INSERT INTO public.notifications_log (user_id, device_id, type, message, read)
    VALUES (v_user_id, v_device_id, 'price_alert', 'Electricity price increased to 0.1234 ZMW/kWh', false)
    ON CONFLICT DO NOTHING;
    
    -- Consumption alert
    INSERT INTO public.notifications_log (user_id, device_id, type, message, read)
    VALUES (v_user_id, v_device_id, 'consumption_alert', 'High power consumption detected: 2500W', false)
    ON CONFLICT DO NOTHING;
    
    -- Device alert
    INSERT INTO public.notifications_log (user_id, device_id, type, message, read)
    VALUES (v_user_id, v_device_id, 'device_alert', 'Energy monitor battery low: 3.2V', false)
    ON CONFLICT DO NOTHING;
    
    -- System alert
    INSERT INTO public.notifications_log (user_id, device_id, type, message, read)
    VALUES (v_user_id, v_device_id, 'system_alert', 'Database sync completed successfully', false)
    ON CONFLICT DO NOTHING;
    
    -- Read notification (won't show in dashboard)
    INSERT INTO public.notifications_log (user_id, device_id, type, message, read)
    VALUES (v_user_id, v_device_id, 'price_alert', 'Previous price update', true)
    ON CONFLICT DO NOTHING;
    
    RAISE NOTICE 'Inserted notifications for user: %', v_user_id;
  ELSE
    RAISE NOTICE 'No test user found. Please create one first.';
  END IF;
END $$;

-- ============================================================================
-- 4. INSERT TEST ELECTRICITY PRICES
-- ============================================================================

-- Residential tariff
INSERT INTO public.energy_prices (price_per_kwh_zmw, tariff_type, source_api)
VALUES (0.1234, 'residential', 'test_api')
ON CONFLICT DO NOTHING;

-- Commercial tariff
INSERT INTO public.energy_prices (price_per_kwh_zmw, tariff_type, source_api)
VALUES (0.1456, 'commercial', 'test_api')
ON CONFLICT DO NOTHING;

-- Industrial tariff
INSERT INTO public.energy_prices (price_per_kwh_zmw, tariff_type, source_api)
VALUES (0.0987, 'industrial', 'test_api')
ON CONFLICT DO NOTHING;

-- Peak hours price
INSERT INTO public.energy_prices (price_per_kwh_zmw, tariff_type, source_api)
VALUES (0.1567, 'peak', 'test_api')
ON CONFLICT DO NOTHING;

-- Off-peak price
INSERT INTO public.energy_prices (price_per_kwh_zmw, tariff_type, source_api)
VALUES (0.0876, 'off-peak', 'test_api')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 5. INSERT TEST RAW READINGS (optional)
-- ============================================================================

DO $$
DECLARE
  v_device_id UUID;
  i INTEGER;
BEGIN
  -- Get test device
  SELECT id INTO v_device_id FROM public.devices WHERE device_eui = 'ESP32-TEST-001' LIMIT 1;
  
  IF v_device_id IS NOT NULL THEN
    -- Insert 10 sample readings from the last 10 hours
    FOR i IN 0..9 LOOP
      INSERT INTO public.raw_readings (
        device_id, 
        timestamp, 
        voltage, 
        current, 
        power_w, 
        energy_kwh, 
        power_factor, 
        frequency
      )
      VALUES (
        v_device_id,
        NOW() - (i || ' hours')::interval,
        230.5 + (RANDOM() * 5),
        8.234 + (RANDOM() * 2),
        1896.3 + (RANDOM() * 500),
        0.528 + (RANDOM() * 0.1),
        0.98 + (RANDOM() * 0.02),
        50.0 + (RANDOM() * 0.5)
      )
      ON CONFLICT DO NOTHING;
    END LOOP;
    
    RAISE NOTICE 'Inserted 10 sample readings for device: %', v_device_id;
  END IF;
END $$;

-- ============================================================================
-- 6. INSERT TEST DAILY AGGREGATES (optional)
-- ============================================================================

DO $$
DECLARE
  v_device_id UUID;
  i INTEGER;
BEGIN
  -- Get test device
  SELECT id INTO v_device_id FROM public.devices WHERE device_eui = 'ESP32-TEST-001' LIMIT 1;
  
  IF v_device_id IS NOT NULL THEN
    -- Insert aggregates for last 7 days
    FOR i IN 0..6 LOOP
      INSERT INTO public.daily_aggregates (
        device_id,
        date,
        total_kwh,
        peak_power,
        avg_power,
        cost_estimated
      )
      VALUES (
        v_device_id,
        CURRENT_DATE - (i || ' days')::interval,
        12.567 + (RANDOM() * 5),
        2500.0 + (RANDOM() * 500),
        523.6 + (RANDOM() * 100),
        1.548 + (RANDOM() * 0.5)
      )
      ON CONFLICT (device_id, date) DO UPDATE SET
        total_kwh = EXCLUDED.total_kwh,
        peak_power = EXCLUDED.peak_power,
        avg_power = EXCLUDED.avg_power,
        cost_estimated = EXCLUDED.cost_estimated,
        updated_at = NOW();
    END LOOP;
    
    RAISE NOTICE 'Inserted 7 days of aggregates for device: %', v_device_id;
  END IF;
END $$;

-- ============================================================================
-- 7. VERIFY DATA WAS INSERTED
-- ============================================================================

-- Check users
SELECT COUNT(*) as user_count FROM public.users;
SELECT id, email, name FROM public.users WHERE email = 'test@smartgrid.local';

-- Check devices
SELECT COUNT(*) as device_count FROM public.devices;
SELECT id, name, device_eui, location FROM public.devices WHERE device_eui = 'ESP32-TEST-001';

-- Check notifications
SELECT COUNT(*) as notification_count FROM public.notifications_log;
SELECT type, message, read, created_at FROM public.notifications_log ORDER BY created_at DESC LIMIT 5;

-- Check prices
SELECT COUNT(*) as price_count FROM public.energy_prices;
SELECT price_per_kwh_zmw, tariff_type, source_api, created_at FROM public.energy_prices ORDER BY created_at DESC LIMIT 5;

-- Check readings (if inserted)
SELECT COUNT(*) as reading_count FROM public.raw_readings;
SELECT timestamp, voltage, current, power_w FROM public.raw_readings ORDER BY timestamp DESC LIMIT 5;

-- Check aggregates (if inserted)
SELECT COUNT(*) as aggregate_count FROM public.daily_aggregates;
SELECT date, total_kwh, peak_power, avg_power, cost_estimated FROM public.daily_aggregates ORDER BY date DESC LIMIT 5;

-- ============================================================================
-- 8. USEFUL QUERIES FOR TESTING
-- ============================================================================

-- Get unread notifications for test user
-- SELECT type, message, created_at FROM public.notifications_log 
-- WHERE user_id = (SELECT id FROM public.users WHERE email = 'test@smartgrid.local')
-- AND read = false
-- ORDER BY created_at DESC;

-- Get latest price
-- SELECT price_per_kwh_zmw, tariff_type, created_at FROM public.energy_prices 
-- ORDER BY created_at DESC LIMIT 1;

-- Get all prices by tariff
-- SELECT price_per_kwh_zmw, tariff_type, created_at FROM public.energy_prices 
-- WHERE tariff_type = 'residential' 
-- ORDER BY created_at DESC;

-- Get device summary
-- SELECT * FROM public.device_summary;

-- Get alert summary
-- SELECT * FROM public.alert_summary;

-- ============================================================================
-- 9. CLEANUP: DELETE TEST DATA (if needed)
-- ============================================================================

-- Delete all test data:
-- DELETE FROM public.notifications_log WHERE user_id = (SELECT id FROM public.users WHERE email = 'test@smartgrid.local');
-- DELETE FROM public.raw_readings WHERE device_id = (SELECT id FROM public.devices WHERE device_eui = 'ESP32-TEST-001');
-- DELETE FROM public.daily_aggregates WHERE device_id = (SELECT id FROM public.devices WHERE device_eui = 'ESP32-TEST-001');
-- DELETE FROM public.devices WHERE device_eui = 'ESP32-TEST-001';
-- DELETE FROM public.users WHERE email = 'test@smartgrid.local';

-- ============================================================================
-- 10. DASHBOARD API ENDPOINTS (for testing)
-- ============================================================================

-- Test in browser console or with curl:

-- Get all unread notifications:
-- curl "http://localhost:3001/notifications_log?select=id,user_id,device_id,type,message,read,created_at&read=eq.false&order=created_at.desc&limit=10"

-- Get latest prices:
-- curl "http://localhost:3001/energy_prices?select=id,price_per_kwh_zmw,tariff_type,created_at&order=created_at.desc&limit=10"

-- Get all notifications:
-- curl "http://localhost:3001/notifications_log?select=*&order=created_at.desc&limit=20"

-- Get prices by tariff:
-- curl "http://localhost:3001/energy_prices?select=*&tariff_type=eq.residential&order=created_at.desc"

-- Get raw readings:
-- curl "http://localhost:3001/raw_readings?select=*&order=timestamp.desc&limit=10"

-- Get daily aggregates:
-- curl "http://localhost:3001/daily_aggregates?select=*&order=date.desc&limit=10"

-- Get device summary view:
-- curl "http://localhost:3001/device_summary?select=*"

-- ============================================================================
-- 11. NOTES
-- ============================================================================

/*
SCHEMA OVERVIEW:

Tables:
- users: System users (email, name, timestamps)
- devices: Energy monitors (user_id, name, device_eui, location)
- raw_readings: Sensor data (device_id, timestamp, voltage, current, power, energy, etc.)
- energy_prices: Electricity prices (price_per_kwh_zmw, tariff_type, source_api)
- daily_aggregates: Daily summaries (device_id, date, total_kwh, peak_power, avg_power, cost)
- notifications_log: User notifications (user_id, device_id, type, message, read)
- alerts: Device alerts (device_id, alert_type, severity, message, resolved)

Views:
- device_summary: Device statistics
- alert_summary: Alert statistics
- current_energy_price: Latest price
- device_consumption_summary: 7-day consumption
- recent_alerts: Recent alerts

Functions:
- calculate_daily_aggregates(device_id, date)
- get_readings_for_export(device_id, days_back)
- get_daily_summary(device_id, days_back)
- get_monthly_summary(device_id, months_back)
- create_notification(user_id, device_id, type, message)

FOREIGN KEY RELATIONSHIPS:
- devices.user_id -> users.id
- raw_readings.device_id -> devices.id
- daily_aggregates.device_id -> devices.id
- notifications_log.user_id -> users.id
- notifications_log.device_id -> devices.id
- alerts.device_id -> devices.id

ROW LEVEL SECURITY:
- Users can only see their own data
- Devices are filtered by user_id
- Readings are filtered by device ownership
- Notifications are filtered by user_id
- Prices are public read
*/
