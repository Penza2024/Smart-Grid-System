-- ============================================================================
-- Dashboard Test Data - Insert sample notifications and prices
-- ============================================================================
-- Run these queries to populate test data for the dashboard
-- 
-- Connect to database:
--   psql -h localhost -U postgres -d postgres
--
-- Then paste these queries

-- ============================================================================
-- 1. INSERT TEST NOTIFICATIONS
-- ============================================================================

-- First, get a user_id (or create a test user if needed)
-- If no users exist, you may need to create one first:
-- INSERT INTO users (email, password_hash) VALUES ('test@example.com', 'hash') RETURNING id;

-- Get the first user ID (or replace with a known UUID)
-- For testing, we'll use a placeholder UUID - replace with actual user_id from your system
-- SELECT id FROM users LIMIT 1;

-- Price alert notification
INSERT INTO notifications_log (user_id, type, message, read)
SELECT id, 'price_alert', 'Electricity price increased to 0.1234 ZMW/kWh', false
FROM users LIMIT 1;

-- Consumption alert
INSERT INTO notifications_log (user_id, type, message, read)
SELECT id, 'consumption_alert', 'High power consumption detected: 2500W', false
FROM users LIMIT 1;

-- Device alert
INSERT INTO notifications_log (user_id, type, message, read)
SELECT id, 'device_alert', 'Energy monitor battery low: 3.2V', false
FROM users LIMIT 1;

-- System alert
INSERT INTO notifications_log (user_id, type, message, read)
SELECT id, 'system_alert', 'Database sync completed successfully', false
FROM users LIMIT 1;

-- Read notification (won't show in dashboard)
INSERT INTO notifications_log (user_id, type, message, read)
SELECT id, 'price_alert', 'Previous price update', true
FROM users LIMIT 1;

-- ============================================================================
-- 2. INSERT TEST ELECTRICITY PRICES
-- ============================================================================

-- Residential tariff
INSERT INTO energy_prices (price_per_kwh_zmw, tariff_type)
VALUES (0.1234, 'residential');

-- Commercial tariff
INSERT INTO energy_prices (price_per_kwh_zmw, tariff_type)
VALUES (0.1456, 'commercial');

-- Industrial tariff
INSERT INTO energy_prices (price_per_kwh_zmw, tariff_type)
VALUES (0.0987, 'industrial');

-- Peak hours price
INSERT INTO energy_prices (price_per_kwh_zmw, tariff_type)
VALUES (0.1567, 'peak');

-- Off-peak price
INSERT INTO energy_prices (price_per_kwh_zmw, tariff_type)
VALUES (0.0876, 'off-peak');

-- ============================================================================
-- 3. VERIFY DATA WAS INSERTED
-- ============================================================================

-- Check notifications
SELECT COUNT(*) as notification_count FROM notifications_log;
SELECT * FROM notifications_log ORDER BY created_at DESC LIMIT 5;

-- Check prices
SELECT COUNT(*) as price_count FROM energy_prices;
SELECT * FROM energy_prices ORDER BY created_at DESC LIMIT 5;

-- ============================================================================
-- 4. OPTIONAL: INSERT SAMPLE READINGS (if raw_readings table exists)
-- ============================================================================

-- Get a device ID first (or use a known UUID)
-- SELECT id FROM devices LIMIT 1;

-- Then insert readings:
-- INSERT INTO raw_readings (device_id, timestamp, voltage, current, power, energy, power_factor, frequency, battery_voltage, cost, valid)
-- VALUES (
--   'device-uuid-here',
--   NOW() - INTERVAL '1 hour',
--   230.5,
--   8.234,
--   1896.3,
--   0.528,
--   0.98,
--   50.0,
--   4.2,
--   0.065,
--   true
-- );

-- ============================================================================
-- 5. OPTIONAL: INSERT SAMPLE DAILY AGGREGATES
-- ============================================================================

-- INSERT INTO daily_aggregates (device_id, date, total_energy_kwh, total_cost, peak_power_w, avg_power_w)
-- VALUES (
--   'device-uuid-here',
--   CURRENT_DATE - INTERVAL '1 day',
--   12.567,
--   1.548,
--   2500.0,
--   523.6
-- );

-- ============================================================================
-- 6. CLEANUP: DELETE TEST DATA (if needed)
-- ============================================================================

-- Delete all test notifications:
-- DELETE FROM notifications_log;

-- Delete all test prices:
-- DELETE FROM energy_prices;

-- Delete specific notification:
-- DELETE FROM notifications_log WHERE type = 'price_alert' AND read = false;

-- ============================================================================
-- 7. USEFUL QUERIES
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
-- 8. DASHBOARD API ENDPOINTS (for testing)
-- ============================================================================

-- Test in browser console or with curl:

-- Get all unread notifications:
-- curl "http://localhost:3001/notifications_log?select=id,type,message,read,created_at&read=eq.false&order=created_at.desc&limit=10"

-- Get latest prices:
-- curl "http://localhost:3001/energy_prices?select=id,price_per_kwh_zmw,tariff_type,created_at&order=created_at.desc&limit=10"

-- Get all notifications:
-- curl "http://localhost:3001/notifications_log?select=*&order=created_at.desc&limit=20"

-- Get prices by tariff:
-- curl "http://localhost:3001/energy_prices?select=*&tariff_type=eq.residential&order=created_at.desc"
