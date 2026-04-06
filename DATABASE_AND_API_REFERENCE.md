# Database Schema & API Reference

## Database Schema

### Users Table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  meter_number TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT,
  phone TEXT,
  address TEXT,
  profile_picture_url TEXT,
  notification_preferences JSONB DEFAULT '{"email": true, "sms": false, "push": true}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX users_email_idx ON users(email);
CREATE INDEX users_meter_number_idx ON users(meter_number);
```

### Devices Table

```sql
CREATE TABLE devices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  meter_number TEXT UNIQUE NOT NULL,
  meter_type TEXT DEFAULT 'single-phase',
  device_name TEXT,
  location TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  installation_date DATE,
  status TEXT DEFAULT 'active',
  last_reading_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX devices_user_id_idx ON devices(user_id);
CREATE INDEX devices_meter_number_idx ON devices(meter_number);
CREATE INDEX devices_status_idx ON devices(status);
```

### Raw Readings Table

```sql
CREATE TABLE raw_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  voltage DOUBLE PRECISION,
  current DOUBLE PRECISION,
  power DOUBLE PRECISION,
  energy DOUBLE PRECISION,
  power_factor DOUBLE PRECISION,
  frequency DOUBLE PRECISION,
  battery_level DOUBLE PRECISION,
  signal_strength INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX raw_readings_device_timestamp_idx ON raw_readings(device_id, timestamp DESC);
CREATE INDEX raw_readings_timestamp_idx ON raw_readings(timestamp DESC);
```

### Daily Aggregates Table

```sql
CREATE TABLE daily_aggregates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  total_kwh DOUBLE PRECISION,
  peak_power DOUBLE PRECISION,
  avg_power DOUBLE PRECISION,
  min_power DOUBLE PRECISION,
  max_power DOUBLE PRECISION,
  peak_hours_usage DOUBLE PRECISION,
  off_peak_usage DOUBLE PRECISION,
  cost_estimated DOUBLE PRECISION,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(device_id, date)
);

CREATE INDEX daily_agg_device_date_idx ON daily_aggregates(device_id, date DESC);
CREATE INDEX daily_agg_date_idx ON daily_aggregates(date DESC);
```

### Energy Prices Table

```sql
CREATE TABLE energy_prices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  price_per_kwh_zmw DOUBLE PRECISION NOT NULL,
  tariff_type TEXT DEFAULT 'residential',
  peak_multiplier DOUBLE PRECISION DEFAULT 1.0,
  off_peak_multiplier DOUBLE PRECISION DEFAULT 0.8,
  peak_hours_start INTEGER DEFAULT 18,
  peak_hours_end INTEGER DEFAULT 21,
  source_api TEXT DEFAULT 'zesco_api',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX energy_prices_timestamp_idx ON energy_prices(timestamp DESC);
```

### Notifications Log Table

```sql
CREATE TABLE notifications_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  action_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX notifications_user_id_idx ON notifications_log(user_id);
CREATE INDEX notifications_device_id_idx ON notifications_log(device_id);
CREATE INDEX notifications_created_at_idx ON notifications_log(created_at DESC);
```

### Alerts Table

```sql
CREATE TABLE alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL,
  severity TEXT DEFAULT 'warning',
  message TEXT NOT NULL,
  threshold_value DOUBLE PRECISION,
  actual_value DOUBLE PRECISION,
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE INDEX alerts_device_id_idx ON alerts(device_id);
CREATE INDEX alerts_created_at_idx ON alerts(created_at DESC);
CREATE INDEX alerts_resolved_idx ON alerts(resolved);
```

---

## Row-Level Security (RLS) Policies

### Users Table

```sql
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY users_own_data ON users
  FOR SELECT USING (id = auth.uid());

CREATE POLICY users_update_own ON users
  FOR UPDATE USING (id = auth.uid());
```

### Devices Table

```sql
ALTER TABLE devices ENABLE ROW LEVEL SECURITY;

CREATE POLICY devices_own_data ON devices
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY devices_insert_own ON devices
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY devices_update_own ON devices
  FOR UPDATE USING (user_id = auth.uid());
```

### Raw Readings Table

```sql
ALTER TABLE raw_readings ENABLE ROW LEVEL SECURITY;

CREATE POLICY readings_own_data ON raw_readings
  FOR SELECT USING (
    device_id IN (
      SELECT id FROM devices WHERE user_id = auth.uid()
    )
  );
```

### Daily Aggregates Table

```sql
ALTER TABLE daily_aggregates ENABLE ROW LEVEL SECURITY;

CREATE POLICY aggregates_own_data ON daily_aggregates
  FOR SELECT USING (
    device_id IN (
      SELECT id FROM devices WHERE user_id = auth.uid()
    )
  );
```

### Notifications Log Table

```sql
ALTER TABLE notifications_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY notifications_own_data ON notifications_log
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY notifications_update_own ON notifications_log
  FOR UPDATE USING (user_id = auth.uid());
```

### Alerts Table

```sql
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY alerts_own_data ON alerts
  FOR SELECT USING (
    device_id IN (
      SELECT id FROM devices WHERE user_id = auth.uid()
    )
  );
```

---

## RPC Functions

### Calculate Daily Cost

```sql
CREATE OR REPLACE FUNCTION calculate_daily_cost(
  p_device_id UUID,
  p_date DATE
) RETURNS DOUBLE PRECISION AS $$
DECLARE
  v_total_kwh DOUBLE PRECISION;
  v_price DOUBLE PRECISION;
  v_cost DOUBLE PRECISION;
BEGIN
  -- Get total energy for the day
  SELECT COALESCE(SUM(energy), 0) INTO v_total_kwh
  FROM raw_readings
  WHERE device_id = p_device_id
    AND DATE(timestamp) = p_date;

  -- Get latest energy price
  SELECT price_per_kwh_zmw INTO v_price
  FROM energy_prices
  WHERE timestamp <= (p_date + INTERVAL '1 day')
  ORDER BY timestamp DESC
  LIMIT 1;

  v_cost := v_total_kwh * COALESCE(v_price, 1.25);

  RETURN v_cost;
END;
$$ LANGUAGE plpgsql STABLE;
```

### Get Readings for Export

```sql
CREATE OR REPLACE FUNCTION get_readings_for_export(
  p_device_id UUID,
  p_days_back INTEGER DEFAULT 30
) RETURNS TABLE (
  timestamp TIMESTAMPTZ,
  voltage DOUBLE PRECISION,
  current DOUBLE PRECISION,
  power DOUBLE PRECISION,
  energy DOUBLE PRECISION,
  power_factor DOUBLE PRECISION,
  frequency DOUBLE PRECISION,
  battery_level DOUBLE PRECISION
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    r.timestamp,
    r.voltage,
    r.current,
    r.power,
    r.energy,
    r.power_factor,
    r.frequency,
    r.battery_level
  FROM raw_readings r
  WHERE r.device_id = p_device_id
    AND r.timestamp > NOW() - (p_days_back || ' days')::INTERVAL
  ORDER BY r.timestamp DESC;
END;
$$ LANGUAGE plpgsql STABLE;
```

### Get Peak Hours Usage

```sql
CREATE OR REPLACE FUNCTION get_peak_hours_usage(
  p_device_id UUID,
  p_days_back INTEGER DEFAULT 30
) RETURNS TABLE (
  peak_usage DOUBLE PRECISION,
  off_peak_usage DOUBLE PRECISION,
  peak_percentage DOUBLE PRECISION
) AS $$
DECLARE
  v_peak DOUBLE PRECISION;
  v_off_peak DOUBLE PRECISION;
  v_total DOUBLE PRECISION;
BEGIN
  SELECT
    COALESCE(SUM(CASE WHEN EXTRACT(HOUR FROM timestamp) >= 18 AND EXTRACT(HOUR FROM timestamp) < 21 THEN power ELSE 0 END), 0),
    COALESCE(SUM(CASE WHEN EXTRACT(HOUR FROM timestamp) < 18 OR EXTRACT(HOUR FROM timestamp) >= 21 THEN power ELSE 0 END), 0)
  INTO v_peak, v_off_peak
  FROM raw_readings
  WHERE device_id = p_device_id
    AND timestamp > NOW() - (p_days_back || ' days')::INTERVAL;

  v_total := v_peak + v_off_peak;

  RETURN QUERY SELECT
    v_peak,
    v_off_peak,
    CASE WHEN v_total > 0 THEN (v_peak / v_total * 100) ELSE 0 END;
END;
$$ LANGUAGE plpgsql STABLE;
```

### Get Consumption Pattern

```sql
CREATE OR REPLACE FUNCTION get_consumption_pattern(
  p_device_id UUID,
  p_days_back INTEGER DEFAULT 30
) RETURNS TABLE (
  hour_of_day INTEGER,
  avg_power DOUBLE PRECISION,
  max_power DOUBLE PRECISION,
  min_power DOUBLE PRECISION
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    EXTRACT(HOUR FROM timestamp)::INTEGER,
    AVG(power),
    MAX(power),
    MIN(power)
  FROM raw_readings
  WHERE device_id = p_device_id
    AND timestamp > NOW() - (p_days_back || ' days')::INTERVAL
  GROUP BY EXTRACT(HOUR FROM timestamp)
  ORDER BY EXTRACT(HOUR FROM timestamp);
END;
$$ LANGUAGE plpgsql STABLE;
```

---

## API Endpoints

### Authentication

#### Sign Up
```
POST /auth/v1/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secure_password",
  "meter_number": "METER-001",
  "name": "John Doe"
}

Response: 200 OK
{
  "user": { "id": "uuid", "email": "user@example.com" },
  "session": { "access_token": "jwt_token", "refresh_token": "refresh_token" }
}
```

#### Sign In
```
POST /auth/v1/signin
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secure_password"
}

Response: 200 OK
{
  "user": { "id": "uuid", "email": "user@example.com" },
  "session": { "access_token": "jwt_token", "refresh_token": "refresh_token" }
}
```

#### Refresh Token
```
POST /auth/v1/refresh
Content-Type: application/json

{
  "refresh_token": "refresh_token"
}

Response: 200 OK
{
  "access_token": "new_jwt_token",
  "refresh_token": "new_refresh_token"
}
```

### Readings

#### Get Latest Reading
```
GET /rest/v1/raw_readings?device_id=eq.{device_id}&order=timestamp.desc&limit=1
Authorization: Bearer {access_token}

Response: 200 OK
[
  {
    "id": "uuid",
    "device_id": "uuid",
    "timestamp": "2024-03-27T10:30:00Z",
    "voltage": 230.5,
    "current": 5.2,
    "power": 1200,
    "energy": 24.5,
    "power_factor": 0.95,
    "frequency": 50.0,
    "battery_level": 85
  }
]
```

#### Get Readings for Date Range
```
GET /rest/v1/raw_readings?device_id=eq.{device_id}&timestamp=gte.{start_date}&timestamp=lte.{end_date}&order=timestamp.desc&limit=1000
Authorization: Bearer {access_token}

Response: 200 OK
[
  { ... },
  { ... }
]
```

#### Get Daily Aggregates
```
GET /rest/v1/daily_aggregates?device_id=eq.{device_id}&date=gte.{start_date}&date=lte.{end_date}&order=date.desc
Authorization: Bearer {access_token}

Response: 200 OK
[
  {
    "id": "uuid",
    "device_id": "uuid",
    "date": "2024-03-27",
    "total_kwh": 24.5,
    "peak_power": 2500,
    "avg_power": 1200,
    "cost_estimated": 30.625
  }
]
```

### Cost Calculations

#### Calculate Daily Cost
```
POST /rest/v1/rpc
Content-Type: application/json
Authorization: Bearer {access_token}

{
  "name": "calculate_daily_cost",
  "args": {
    "p_device_id": "uuid",
    "p_date": "2024-03-27"
  }
}

Response: 200 OK
{
  "result": 30.625
}
```

#### Get Monthly Cost
```
GET /rest/v1/daily_aggregates?device_id=eq.{device_id}&date=gte.{month_start}&date=lt.{month_end}
Authorization: Bearer {access_token}

Response: 200 OK
[
  { "date": "2024-03-01", "cost_estimated": 30.625 },
  { "date": "2024-03-02", "cost_estimated": 28.750 },
  ...
]
```

### Patterns & Analytics

#### Get Peak Hours Usage
```
POST /rest/v1/rpc
Content-Type: application/json
Authorization: Bearer {access_token}

{
  "name": "get_peak_hours_usage",
  "args": {
    "p_device_id": "uuid",
    "p_days_back": 30
  }
}

Response: 200 OK
{
  "peak_usage": 1500,
  "off_peak_usage": 800,
  "peak_percentage": 65.2
}
```

#### Get Consumption Pattern
```
POST /rest/v1/rpc
Content-Type: application/json
Authorization: Bearer {access_token}

{
  "name": "get_consumption_pattern",
  "args": {
    "p_device_id": "uuid",
    "p_days_back": 30
  }
}

Response: 200 OK
[
  { "hour_of_day": 0, "avg_power": 500, "max_power": 800, "min_power": 300 },
  { "hour_of_day": 1, "avg_power": 450, "max_power": 700, "min_power": 250 },
  ...
]
```

### Energy Prices

#### Get Current Price
```
GET /rest/v1/energy_prices?order=timestamp.desc&limit=1
Authorization: Bearer {access_token}

Response: 200 OK
[
  {
    "id": "uuid",
    "timestamp": "2024-03-27T10:00:00Z",
    "price_per_kwh_zmw": 1.25,
    "tariff_type": "residential",
    "peak_multiplier": 1.0,
    "off_peak_multiplier": 0.8
  }
]
```

#### Get Price History
```
GET /rest/v1/energy_prices?order=timestamp.desc&limit=100
Authorization: Bearer {access_token}

Response: 200 OK
[
  { ... },
  { ... }
]
```

### Notifications

#### Get Notifications
```
GET /rest/v1/notifications_log?user_id=eq.{user_id}&order=created_at.desc&limit=50
Authorization: Bearer {access_token}

Response: 200 OK
[
  {
    "id": "uuid",
    "user_id": "uuid",
    "device_id": "uuid",
    "type": "alert",
    "title": "High Usage Alert",
    "message": "Your power consumption exceeded 2000W",
    "read": false,
    "created_at": "2024-03-27T10:30:00Z"
  }
]
```

#### Mark Notification as Read
```
PATCH /rest/v1/notifications_log?id=eq.{notification_id}
Content-Type: application/json
Authorization: Bearer {access_token}

{
  "read": true
}

Response: 200 OK
{
  "id": "uuid",
  "read": true
}
```

### Data Export

#### Export to CSV
```
POST /rest/v1/rpc
Content-Type: application/json
Authorization: Bearer {access_token}

{
  "name": "get_readings_for_export",
  "args": {
    "p_device_id": "uuid",
    "p_days_back": 30
  }
}

Response: 200 OK
[
  {
    "timestamp": "2024-03-27T10:30:00Z",
    "voltage": 230.5,
    "current": 5.2,
    "power": 1200,
    "energy": 24.5,
    "power_factor": 0.95,
    "frequency": 50.0,
    "battery_level": 85
  }
]
```

---

## Error Responses

### 401 Unauthorized
```json
{
  "code": "PGRST301",
  "message": "JWT expired",
  "details": "Token has expired"
}
```

### 403 Forbidden
```json
{
  "code": "PGRST301",
  "message": "new row violates row-level security policy",
  "details": "You do not have permission to access this data"
}
```

### 404 Not Found
```json
{
  "code": "PGRST116",
  "message": "The requested resource was not found",
  "details": "Device not found"
}
```

### 400 Bad Request
```json
{
  "code": "PGRST301",
  "message": "Invalid input",
  "details": "Device ID must be a valid UUID"
}
```

---

## Rate Limiting

- **Authentication endpoints:** 10 requests per minute per IP
- **Data endpoints:** 100 requests per minute per user
- **Export endpoints:** 5 requests per minute per user
- **RPC functions:** 50 requests per minute per user

---

## Caching Strategy

- **Raw readings:** Cache for 1 minute
- **Daily aggregates:** Cache for 1 hour
- **Energy prices:** Cache for 1 hour
- **User profile:** Cache for 24 hours
- **Device list:** Cache for 24 hours

---

**Document Version:** 1.0  
**Status:** Ready for Implementation  
**Last Updated:** March 27, 2026
