-- ============================================================================
-- Dashboard Test Data - Fixed Version
-- ============================================================================
-- This version handles the actual database schema with required columns
-- 
-- Connect to database:
--   psql -h localhost -U postgres -d postgres
--
-- Then paste these queries

-- ============================================================================
-- 1. CHECK EXISTING DATA
-- ============================================================================

-- Check if users exist
SELECT COUNT(*) as user_count FROM users;

-- Check if devices exist
SELECT COUNT(*) as device_count FROM devices;

-- ============================================================================
-- 2. CREATE TEST USER IF NEEDED
-- ============================================================================

-- If no users exist, create one:
-- INSERT INTO users (email, password_hash, created_at)
-- VALUES ('test@example.com', 'test_hash', NOW())
-- ON CONFLICT DO NOTHING;

-- ============================================================================
-- 3. INSERT TEST NOTIFICATIONS (with user_id)
-- ============================================================================

-- Get first user ID and insert notifications
DO $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Get first user
  SELECT id INTO v_user_id FROM users LIMIT 1;
  
  IF v_user_id IS NOT NULL THEN
    -- Price alert notification
    INSERT INTO notifications_log (user_id, type, message, read)
    VALUES (v_user_id, 'price_alert', 'Electricity price increased to 0.1234 ZMW/kWh', false);
    
    -- Consumption alert
    INSERT INTO notifications_log (user_id, type, message, read)
    VALUES (v_user_id, 'consumption_alert', 'High power consumption detected: 2500W', false);
    
    -- Device alert
    INSERT INTO notifications_log (user_id, type, message, read)
    VALUES (v_user_id, 'device_alert', 'Energy monitor battery low: 3.2V', false);
    
    -- System alert
    INSERT INTO notifications_log (user_id, type, message, read)
    VALUES (v_user_id, 'system_alert', 'Database sync completed successfully', false);
    
    -- Read notification (won't show in dashboard)
    INSERT INTO notifications_log (user_id, type, message, read)
    VALUES (v_user_id, 'price_alert', 'Previous price update', true);
    
    RAISE NOTICE 'Inserted 5 test notifications for user: %', v_user_id;
  ELSE
    RAISE NOTICE 'No users found. Please create a user first.';
  END IF;
END $$;

-- ============================================================================
-- 4. INSERT TEST ELECTRICITY PRICES
-- ============================================================================

-- Residential tariff
INSERT INTO energy_prices (price_per_kwh_zmw, tariff_type)
VALUES (0.1234, 'residential')
ON CONFLICT DO NOTHING;

-- Commercial tariff
INSERT INTO energy_prices (price_per_kwh_zmw, tariff_type)
VALUES (0.1456, 'commercial')
ON CONFLICT DO NOTHING;

-- Industrial tariff
INSERT INTO energy_prices (price_per_kwh_zmw, tariff_type)
VALUES (0.0987, 'industrial')
ON CONFLICT DO NOTHING;

-- Peak hours price
INSERT INTO energy_prices (price_per_kwh_zmw, tariff_type)
VALUES (0.1567, 'peak')
ON CONFLICT DO NOTHING;

-- Off-peak price
INSERT INTO energy_prices (price_per_kwh_zmw, tariff_type)
VALUES (0.0876, 'off-peak')
ON CONFLICT DO NOTHING;

-- ============================================================================
-- 5. VERIFY DATA WAS INSERTED
-- ============================================================================

-- Check notifications
SELECT COUNT(*) as notification_count FROM notifications_log;
SELECT * FROM notifications_log ORDER BY created_at DESC LIMIT 5;

-- Check prices
SELECT COUNT(*) as price_count FROM energy_prices;
SELECT * FROM energy_prices ORDER BY created_at DESC LIMIT 5;

-- ============================================================================
-- 6. OPTIONAL: INSERT SAMPLE READINGS (if raw_readings table exists)
-- ============================================================================

-- Get first device ID
-- DO $$
-- DECLARE
--   v_device_id UUID;
-- BEGIN
--   SELECT id INTO v_device_id FROM devices LIMIT 1;
--   
--   IF v_device_id IS NOT NULL THEN
--     INSERT INTO raw_readings (device_id, timestamp, voltage, current, power, energy, power_factor, frequency, battery_voltage, cost, valid)
--     VALUES (
--       v_device_id,
--       NOW() - INTERVAL '1 hour',
--       230.5,
--       8.234,
--       1896.3,
--       0.528,
--       0.98,
--       50.0,
--       4.2,
--       0.065,
--       true
--     );
--   END IF;
-- END $$;

-- ============================================================================
-- 7. OPTIONAL: INSERT SAMPLE DAILY AGGREGATES
-- ============================================================================

-- DO $$
-- DECLARE
--   v_device_id UUID;
-- BEGIN
--   SELECT id INTO v_device_id FROM devices LIMIT 1;
--   
--   IF v_device_id IS NOT NULL THEN
--     INSERT INTO daily_aggregates (device_id, date, total_energy_kwh, total_cost, peak_power_w, avg_power_w)
--     VALUES (
--       v_device_id,
--       CURRENT_DATE - INTERVAL '1 day',
--       12.567,
--       1.548,
--       2500.0,
--       523.6
--     );
--   END IF;
-- END $$;

-- ============================================================================
-- 8. CLEANUP: DELETE TEST DATA (if needed)
-- ============================================================================

-- Delete all test notifications:
-- DELETE FROM notifications_log WHERE type IN ('price_alert', 'consumption_alert', 'device_alert', 'system_alert');

-- Delete all test prices:
-- DELETE FROM energy_prices WHERE tariff_type IN ('residential', 'commercial', 'industrial', 'peak', 'off-peak');

-- Delete specific notification:
-- DELETE FROM notifications_log WHERE type = 'price_alert' AND read = false;

-- ============================================================================
-- 9. USEFUL QUERIES
-- ============================================================================

-- Count unread notifications
-- SELECT COUNT(*) FROM notifications_log WHERE read = false;

-- Get latest price
-- SELECT * FROM energy_prices ORDER BY created_at DESC LIMIT 1;

-- Get prices by tariff type
-- SELECT * FROM energy_prices WHERE tariff_type = 'residential' ORDER BY created_at DESC;

-- Get notifications from last 24 hours
-- SELECT * FROM notifications_log WHERE created_at > NOW() - INTERVAL '24 hours' ORDER BY created_at DESC;

-- Get average price
-- SELECT AVG(price_per_kwh_zmw) as avg_price FROM energy_prices;

-- Get price range
-- SELECT MIN(price_per_kwh_zmw) as min_price, MAX(price_per_kwh_zmw) as max_price FROM energy_prices;

-- ============================================================================
-- 10. DASHBOARD API ENDPOINTS (for testing)
-- ============================================================================

-- Test in browser console or with curl:

-- Get all unread notifications:
-- curl "http://localhost:3001/notifications_log?select=id,user_id,type,message,read,created_at&read=eq.false&order=created_at.desc&limit=10"

-- Get latest prices:
-- curl "http://localhost:3001/energy_prices?select=id,price_per_kwh_zmw,tariff_type,created_at&order=created_at.desc&limit=10"

-- Get all notifications:
-- curl "http://localhost:3001/notifications_log?select=*&order=created_at.desc&limit=20"

-- Get prices by tariff:
-- curl "http://localhost:3001/energy_prices?select=*&tariff_type=eq.residential&order=created_at.desc"
