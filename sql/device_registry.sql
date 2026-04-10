-- Device Registry Schema for ESP32 Linking
-- Tracks all ESP32 devices, API keys, and connection status

-- ESP32 Devices Table
CREATE TABLE IF NOT EXISTS esp32_devices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_name TEXT NOT NULL,
  device_id TEXT UNIQUE NOT NULL, -- MAC address or unique identifier from ESP32
  ip_address INET,
  mac_address TEXT UNIQUE,
  firmware_version TEXT,
  api_key TEXT UNIQUE NOT NULL, -- Generated API key for authentication
  api_key_hash TEXT NOT NULL, -- Hashed for storage
  status TEXT DEFAULT 'offline', -- online, offline, error
  last_seen_at TIMESTAMPTZ,
  last_error TEXT,
  last_error_at TIMESTAMPTZ,
  paired_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX esp32_devices_user_id_idx ON esp32_devices(user_id);
CREATE INDEX esp32_devices_device_id_idx ON esp32_devices(device_id);
CREATE INDEX esp32_devices_api_key_idx ON esp32_devices(api_key_hash);
CREATE INDEX esp32_devices_status_idx ON esp32_devices(status);

-- Device Health Metrics Table
CREATE TABLE IF NOT EXISTS device_health (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID NOT NULL REFERENCES esp32_devices(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  uptime_seconds BIGINT,
  wifi_signal_strength INTEGER, -- dBm
  memory_free BIGINT,
  memory_used BIGINT,
  cpu_temp FLOAT,
  battery_voltage FLOAT,
  last_sync_duration_ms INTEGER,
  sync_success BOOLEAN,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX device_health_device_timestamp_idx ON device_health(device_id, timestamp DESC);

-- Device API Keys Audit Log
CREATE TABLE IF NOT EXISTS device_api_keys_audit (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID NOT NULL REFERENCES esp32_devices(id) ON DELETE CASCADE,
  action TEXT NOT NULL, -- created, rotated, revoked
  old_key_hash TEXT,
  new_key_hash TEXT,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX device_api_keys_audit_device_idx ON device_api_keys_audit(device_id);

-- RLS Policies for esp32_devices
ALTER TABLE esp32_devices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own devices"
  ON esp32_devices FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own devices"
  ON esp32_devices FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own devices"
  ON esp32_devices FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own devices"
  ON esp32_devices FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for device_health
ALTER TABLE device_health ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view health of their devices"
  ON device_health FOR SELECT
  USING (
    device_id IN (
      SELECT id FROM esp32_devices WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Service role can insert health data"
  ON device_health FOR INSERT
  WITH CHECK (true);

-- Function to hash API keys
CREATE OR REPLACE FUNCTION hash_api_key(key TEXT)
RETURNS TEXT AS $$
BEGIN
  RETURN encode(digest(key, 'sha256'), 'hex');
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to verify API key
CREATE OR REPLACE FUNCTION verify_api_key(device_id_param UUID, api_key TEXT)
RETURNS BOOLEAN AS $$
DECLARE
  stored_hash TEXT;
BEGIN
  SELECT api_key_hash INTO stored_hash
  FROM esp32_devices
  WHERE id = device_id_param;
  
  RETURN stored_hash = hash_api_key(api_key);
END;
$$ LANGUAGE plpgsql;

-- Function to rotate API key
CREATE OR REPLACE FUNCTION rotate_device_api_key(device_id_param UUID, new_api_key TEXT)
RETURNS TABLE(success BOOLEAN, message TEXT) AS $$
DECLARE
  old_hash TEXT;
  new_hash TEXT;
BEGIN
  SELECT api_key_hash INTO old_hash FROM esp32_devices WHERE id = device_id_param;
  
  new_hash := hash_api_key(new_api_key);
  
  UPDATE esp32_devices
  SET api_key = new_api_key, api_key_hash = new_hash, updated_at = NOW()
  WHERE id = device_id_param;
  
  INSERT INTO device_api_keys_audit (device_id, action, old_key_hash, new_key_hash, reason)
  VALUES (device_id_param, 'rotated', old_hash, new_hash, 'Manual rotation');
  
  RETURN QUERY SELECT true, 'API key rotated successfully'::TEXT;
END;
$$ LANGUAGE plpgsql;

-- Function to update device status
CREATE OR REPLACE FUNCTION update_device_status(
  device_id_param UUID,
  new_status TEXT,
  error_msg TEXT DEFAULT NULL
)
RETURNS void AS $$
BEGIN
  UPDATE esp32_devices
  SET 
    status = new_status,
    last_seen_at = CASE WHEN new_status = 'online' THEN NOW() ELSE last_seen_at END,
    last_error = error_msg,
    last_error_at = CASE WHEN error_msg IS NOT NULL THEN NOW() ELSE last_error_at END,
    updated_at = NOW()
  WHERE id = device_id_param;
END;
$$ LANGUAGE plpgsql;
