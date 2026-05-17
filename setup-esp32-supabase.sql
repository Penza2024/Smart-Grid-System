-- ================================================================
-- Smart Grid System — Full Supabase Schema
-- Run in Supabase: Dashboard → SQL Editor → New Query → Run
-- ================================================================

-- ----------------------------------------------------------------
-- 1. energy_readings  (ESP32 posts here every 10 s)
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS energy_readings (
  id               BIGSERIAL    PRIMARY KEY,
  device_id        TEXT         NOT NULL,
  device_name      TEXT,
  voltage          FLOAT,
  current          FLOAT,
  power            FLOAT,           -- watts
  energy           FLOAT,           -- kWh
  power_factor     FLOAT,
  frequency        FLOAT,
  battery_voltage  FLOAT,           -- raw volts (3.0–4.2 V)
  timestamp        TIMESTAMPTZ,
  created_at       TIMESTAMPTZ  DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_er_device_id  ON energy_readings(device_id);
CREATE INDEX IF NOT EXISTS idx_er_created_at ON energy_readings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_er_ts         ON energy_readings(timestamp   DESC);

-- ----------------------------------------------------------------
-- 2. devices  (ESP32 self-registers; map + dashboard reads this)
--    PRIMARY KEY = MAC hex string = energy_readings.device_id
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS devices (
  id               TEXT         PRIMARY KEY,  -- MAC e.g. AABBCCDDEEFF
  user_id          UUID,
  name             TEXT         NOT NULL DEFAULT 'Energy Monitor',
  location         TEXT         DEFAULT 'Lusaka, Zambia',
  latitude         FLOAT        DEFAULT -15.3875,
  longitude        FLOAT        DEFAULT  28.3228,
  device_type      TEXT         DEFAULT 'energy_meter',
  ip_address       TEXT,
  firmware_version TEXT,
  status           TEXT         DEFAULT 'offline',
  last_seen_at     TIMESTAMPTZ,
  created_at       TIMESTAMPTZ  DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_devices_user_id  ON devices(user_id);
CREATE INDEX IF NOT EXISTS idx_devices_location ON devices(location);

-- ----------------------------------------------------------------
-- 3. esp32_devices  (manual pairing registry; DevicePairing UI)
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS esp32_devices (
  id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  device_name      TEXT         NOT NULL,
  device_id        TEXT         NOT NULL UNIQUE,  -- MAC address
  ip_address       TEXT,
  mac_address      TEXT,
  firmware_version TEXT,
  api_key          TEXT,
  status           TEXT         DEFAULT 'offline',
  last_seen_at     TIMESTAMPTZ,
  last_error       TEXT,
  paired_at        TIMESTAMPTZ  DEFAULT NOW(),
  created_at       TIMESTAMPTZ  DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_esp32_device_id ON esp32_devices(device_id);

-- ----------------------------------------------------------------
-- 4. energy_prices
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS energy_prices (
  id                BIGSERIAL   PRIMARY KEY,
  price_per_kwh_zmw FLOAT       NOT NULL DEFAULT 1.87,
  tariff_type       TEXT        DEFAULT 'residential',
  created_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ep_created_at ON energy_prices(created_at DESC);

INSERT INTO energy_prices (price_per_kwh_zmw, tariff_type)
VALUES (1.87, 'residential')
ON CONFLICT DO NOTHING;

-- ----------------------------------------------------------------
-- 5. notifications_log
-- ----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications_log (
  id         BIGSERIAL   PRIMARY KEY,
  device_id  TEXT,
  type       TEXT,
  message    TEXT,
  read       BOOLEAN     DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notif_read       ON notifications_log(read);
CREATE INDEX IF NOT EXISTS idx_notif_created_at ON notifications_log(created_at DESC);

-- ----------------------------------------------------------------
-- 6. raw_readings VIEW
--    Column aliases match TypeScript EnergyReading interface exactly.
--    power → power_w, energy → energy_kwh
-- ----------------------------------------------------------------
CREATE OR REPLACE VIEW raw_readings AS
SELECT
  id,
  device_id,
  device_name,
  COALESCE(timestamp, created_at)  AS timestamp,
  voltage,
  current,
  power                            AS power_w,       -- TypeScript: power_w
  energy                           AS energy_kwh,    -- TypeScript: energy_kwh
  power_factor,
  frequency,
  battery_voltage,
  created_at
FROM energy_readings;

-- ----------------------------------------------------------------
-- 7. daily_aggregates VIEW
--    Column names match TypeScript DailyAggregate interface exactly.
--    total_energy_kwh, avg_power_w, peak_power_w, min_power_w
-- ----------------------------------------------------------------
CREATE OR REPLACE VIEW daily_aggregates AS
SELECT
  device_id,
  DATE(COALESCE(timestamp, created_at))    AS date,
  SUM(energy)                              AS total_energy_kwh,  -- TypeScript: total_energy_kwh
  AVG(power)                               AS avg_power_w,       -- TypeScript: avg_power_w
  MAX(power)                               AS peak_power_w,      -- TypeScript: peak_power_w
  MIN(power)                               AS min_power_w,       -- TypeScript: min_power_w
  COUNT(*)                                 AS reading_count
FROM energy_readings
GROUP BY device_id, DATE(COALESCE(timestamp, created_at));

-- ----------------------------------------------------------------
-- 8. Supabase Realtime
-- ----------------------------------------------------------------
ALTER TABLE energy_readings REPLICA IDENTITY FULL;
ALTER TABLE devices         REPLICA IDENTITY FULL;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND tablename='energy_readings') THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE energy_readings;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND tablename='devices') THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE devices;
    END IF;
  END IF;
END $$;

-- ----------------------------------------------------------------
-- 9. Row-Level Security (open for anon key — local network device)
-- ----------------------------------------------------------------
ALTER TABLE energy_readings   ENABLE ROW LEVEL SECURITY;
ALTER TABLE devices           ENABLE ROW LEVEL SECURITY;
ALTER TABLE esp32_devices     ENABLE ROW LEVEL SECURITY;
ALTER TABLE energy_prices     ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications_log ENABLE ROW LEVEL SECURITY;

-- energy_readings
DROP POLICY IF EXISTS "anon read energy_readings"   ON energy_readings;
DROP POLICY IF EXISTS "anon insert energy_readings" ON energy_readings;
CREATE POLICY "anon read energy_readings"   ON energy_readings FOR SELECT USING (true);
CREATE POLICY "anon insert energy_readings" ON energy_readings FOR INSERT WITH CHECK (true);

-- devices (ESP self-registers; all consumers can read)
DROP POLICY IF EXISTS "anon read devices"   ON devices;
DROP POLICY IF EXISTS "anon upsert devices" ON devices;
DROP POLICY IF EXISTS "anon update devices" ON devices;
CREATE POLICY "anon read devices"   ON devices FOR SELECT USING (true);
CREATE POLICY "anon upsert devices" ON devices FOR INSERT WITH CHECK (true);
CREATE POLICY "anon update devices" ON devices FOR UPDATE USING (true);

-- esp32_devices (pairing registry)
DROP POLICY IF EXISTS "anon read esp32_devices"   ON esp32_devices;
DROP POLICY IF EXISTS "anon insert esp32_devices" ON esp32_devices;
DROP POLICY IF EXISTS "anon update esp32_devices" ON esp32_devices;
CREATE POLICY "anon read esp32_devices"   ON esp32_devices FOR SELECT USING (true);
CREATE POLICY "anon insert esp32_devices" ON esp32_devices FOR INSERT WITH CHECK (true);
CREATE POLICY "anon update esp32_devices" ON esp32_devices FOR UPDATE USING (true);

-- energy_prices / notifications
DROP POLICY IF EXISTS "anon read energy_prices"  ON energy_prices;
DROP POLICY IF EXISTS "anon read notifications"  ON notifications_log;
CREATE POLICY "anon read energy_prices" ON energy_prices     FOR SELECT USING (true);
CREATE POLICY "anon read notifications" ON notifications_log FOR SELECT USING (true);
