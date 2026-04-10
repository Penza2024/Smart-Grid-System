# Complete Database Schema Reference

## Overview

The Smart Grid System uses a PostgreSQL database with the following structure:

```
users (1) ──┬─→ (many) devices
            │
            └─→ (many) notifications_log
                       │
                       └─→ (many) raw_readings
                       └─→ (many) daily_aggregates
                       └─→ (many) alerts
```

## Tables

### 1. USERS Table

**Purpose**: Store system users

**Columns**:
```sql
id              UUID PRIMARY KEY DEFAULT uuid_generate_v4()
email           TEXT UNIQUE NOT NULL
name            TEXT
created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

**Indexes**:
- `users_email_idx` on `email`

**Constraints**:
- Email must be unique
- Email is required

**Example**:
```sql
INSERT INTO users (email, name) 
VALUES ('test@smartgrid.local', 'Test User');
```

---

### 2. DEVICES Table

**Purpose**: Store energy monitoring devices

**Columns**:
```sql
id              UUID PRIMARY KEY DEFAULT uuid_generate_v4()
user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE
name            TEXT NOT NULL
device_eui      TEXT UNIQUE
location        TEXT
latitude        DOUBLE PRECISION
longitude       DOUBLE PRECISION
created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

**Indexes**:
- `devices_user_id_idx` on `user_id`
- `devices_device_eui_idx` on `device_eui`

**Constraints**:
- `user_id` is required (foreign key to users)
- `name` is required
- `device_eui` must be unique

**Example**:
```sql
INSERT INTO devices (user_id, name, device_eui, location)
SELECT id, 'Main Meter', 'ESP32-001', 'Living Room'
FROM users WHERE email = 'test@smartgrid.local';
```

---

### 3. RAW_READINGS Table

**Purpose**: Store sensor readings from devices

**Columns**:
```sql
id              UUID PRIMARY KEY DEFAULT uuid_generate_v4()
device_id       UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE
timestamp       TIMESTAMPTZ NOT NULL DEFAULT NOW()
voltage         DOUBLE PRECISION
current         DOUBLE PRECISION
power_w         DOUBLE PRECISION
energy_kwh      DOUBLE PRECISION
power_factor    DOUBLE PRECISION
frequency       DOUBLE PRECISION
created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

**Indexes**:
- `raw_readings_device_timestamp_idx` on `(device_id, timestamp DESC)`
- `raw_readings_timestamp_idx` on `timestamp DESC`

**Constraints**:
- `device_id` is required (foreign key to devices)
- `timestamp` is required

**Example**:
```sql
INSERT INTO raw_readings (device_id, timestamp, voltage, current, power_w, energy_kwh)
SELECT id, NOW(), 230.5, 8.234, 1896.3, 0.528
FROM devices WHERE device_eui = 'ESP32-001';
```

---

### 4. ENERGY_PRICES Table

**Purpose**: Store electricity price information

**Columns**:
```sql
id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4()
timestamp           TIMESTAMPTZ NOT NULL DEFAULT NOW()
price_per_kwh_zmw   DOUBLE PRECISION NOT NULL
tariff_type         TEXT DEFAULT 'residential'
source_api          TEXT DEFAULT 'zesco_api'
created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

**Indexes**:
- `energy_prices_timestamp_idx` on `timestamp DESC`

**Constraints**:
- `price_per_kwh_zmw` is required
- No foreign keys (public data)

**Tariff Types**:
- `residential` - Residential customers
- `commercial` - Commercial customers
- `industrial` - Industrial customers
- `peak` - Peak hours rate
- `off-peak` - Off-peak hours rate

**Example**:
```sql
INSERT INTO energy_prices (price_per_kwh_zmw, tariff_type, source_api)
VALUES (0.1234, 'residential', 'zesco_api');
```

---

### 5. DAILY_AGGREGATES Table

**Purpose**: Store daily consumption summaries

**Columns**:
```sql
id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4()
device_id           UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE
date                DATE NOT NULL
total_kwh           DOUBLE PRECISION
peak_power          DOUBLE PRECISION
avg_power           DOUBLE PRECISION
cost_estimated      DOUBLE PRECISION
created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

**Indexes**:
- `daily_agg_device_date_idx` on `(device_id, date DESC)`
- `daily_agg_date_idx` on `date DESC`

**Constraints**:
- `device_id` is required (foreign key to devices)
- `date` is required
- Unique constraint on `(device_id, date)`

**Example**:
```sql
INSERT INTO daily_aggregates (device_id, date, total_kwh, peak_power, avg_power, cost_estimated)
SELECT id, CURRENT_DATE, 12.567, 2500.0, 523.6, 1.548
FROM devices WHERE device_eui = 'ESP32-001';
```

---

### 6. NOTIFICATIONS_LOG Table

**Purpose**: Store user notifications and alerts

**Columns**:
```sql
id          UUID PRIMARY KEY DEFAULT uuid_generate_v4()
user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE
device_id   UUID REFERENCES devices(id) ON DELETE CASCADE
type        TEXT NOT NULL
message     TEXT NOT NULL
read        BOOLEAN DEFAULT FALSE
created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
```

**Indexes**:
- `notifications_user_id_idx` on `user_id`
- `notifications_device_id_idx` on `device_id`
- `notifications_created_at_idx` on `created_at DESC`
- `notif_read_idx` on `(read, created_at DESC)`

**Constraints**:
- `user_id` is required (foreign key to users)
- `device_id` is optional (foreign key to devices)
- `type` is required
- `message` is required

**Notification Types**:
- `price_alert` - Electricity price changes
- `consumption_alert` - High power usage
- `device_alert` - Device status issues
- `system_alert` - System events

**Example**:
```sql
INSERT INTO notifications_log (user_id, device_id, type, message, read)
SELECT u.id, d.id, 'price_alert', 'Price increased to 0.1234 ZMW/kWh', false
FROM users u, devices d
WHERE u.email = 'test@smartgrid.local' AND d.device_eui = 'ESP32-001';
```

---

### 7. ALERTS Table

**Purpose**: Store device alerts and warnings

**Columns**:
```sql
id          UUID PRIMARY KEY DEFAULT uuid_generate_v4()
device_id   UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE
alert_type  TEXT NOT NULL
severity    TEXT DEFAULT 'warning'
message     TEXT NOT NULL
resolved    BOOLEAN DEFAULT FALSE
created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
resolved_at TIMESTAMPTZ
```

**Indexes**:
- `alerts_device_id_idx` on `device_id`
- `alerts_created_at_idx` on `created_at DESC`

**Constraints**:
- `device_id` is required (foreign key to devices)
- `alert_type` is required
- `message` is required

**Severity Levels**:
- `info` - Informational
- `warning` - Warning
- `critical` - Critical

**Example**:
```sql
INSERT INTO alerts (device_id, alert_type, severity, message)
SELECT id, 'overcurrent', 'critical', 'Overcurrent detected: 15A'
FROM devices WHERE device_eui = 'ESP32-001';
```

---

## Views

### 1. DEVICE_SUMMARY View

**Purpose**: Get device statistics

**Columns**:
```sql
id              UUID
name            TEXT
location        TEXT
reading_count   BIGINT
last_reading    TIMESTAMPTZ
avg_power       DOUBLE PRECISION
peak_power      DOUBLE PRECISION
total_energy    DOUBLE PRECISION
```

**Query**:
```sql
SELECT * FROM device_summary;
```

---

### 2. ALERT_SUMMARY View

**Purpose**: Get alert statistics

**Columns**:
```sql
id              UUID
name            TEXT
total_alerts    BIGINT
open_alerts     BIGINT
latest_alert    TIMESTAMPTZ
```

**Query**:
```sql
SELECT * FROM alert_summary;
```

---

### 3. CURRENT_ENERGY_PRICE View

**Purpose**: Get the latest energy price

**Columns**:
```sql
price_per_kwh_zmw   DOUBLE PRECISION
tariff_type         TEXT
source_api          TEXT
timestamp           TIMESTAMPTZ
```

**Query**:
```sql
SELECT * FROM current_energy_price;
```

---

### 4. DEVICE_CONSUMPTION_SUMMARY View

**Purpose**: Get 7-day consumption summary

**Columns**:
```sql
id              UUID
device_name     TEXT
total_kwh_7d    DOUBLE PRECISION
peak_power_7d   DOUBLE PRECISION
avg_power_7d    DOUBLE PRECISION
cost_7d         DOUBLE PRECISION
```

**Query**:
```sql
SELECT * FROM device_consumption_summary;
```

---

### 5. RECENT_ALERTS View

**Purpose**: Get recent alerts (last 7 days)

**Columns**:
```sql
id              UUID
device_id       UUID
device_name     TEXT
alert_type      TEXT
message         TEXT
severity        TEXT
triggered_at    TIMESTAMPTZ
resolved        BOOLEAN
```

**Query**:
```sql
SELECT * FROM recent_alerts;
```

---

## Functions

### 1. calculate_daily_aggregates()

**Purpose**: Calculate daily aggregates for a device

**Signature**:
```sql
calculate_daily_aggregates(p_device_id UUID, p_date DATE) RETURNS VOID
```

**Usage**:
```sql
SELECT calculate_daily_aggregates('device-uuid'::uuid, '2025-03-27'::date);
```

---

### 2. get_readings_for_export()

**Purpose**: Get readings for CSV export

**Signature**:
```sql
get_readings_for_export(p_device_id UUID, p_days_back INTEGER DEFAULT 30)
RETURNS TABLE (
  timestamp TIMESTAMPTZ,
  voltage DOUBLE PRECISION,
  current DOUBLE PRECISION,
  power DOUBLE PRECISION,
  energy DOUBLE PRECISION,
  power_factor DOUBLE PRECISION,
  frequency DOUBLE PRECISION,
  battery_level DOUBLE PRECISION
)
```

**Usage**:
```sql
SELECT * FROM get_readings_for_export('device-uuid'::uuid, 30);
```

---

### 3. get_daily_summary()

**Purpose**: Get daily consumption summary

**Signature**:
```sql
get_daily_summary(p_device_id UUID, p_days_back INTEGER DEFAULT 30)
RETURNS TABLE (
  date DATE,
  total_kwh DOUBLE PRECISION,
  peak_power DOUBLE PRECISION,
  avg_power DOUBLE PRECISION,
  cost_estimated DOUBLE PRECISION
)
```

**Usage**:
```sql
SELECT * FROM get_daily_summary('device-uuid'::uuid, 7);
```

---

### 4. get_monthly_summary()

**Purpose**: Get monthly consumption summary

**Signature**:
```sql
get_monthly_summary(p_device_id UUID, p_months_back INTEGER DEFAULT 12)
RETURNS TABLE (
  month TEXT,
  total_kwh DOUBLE PRECISION,
  peak_power DOUBLE PRECISION,
  avg_power DOUBLE PRECISION,
  cost_estimated DOUBLE PRECISION
)
```

**Usage**:
```sql
SELECT * FROM get_monthly_summary('device-uuid'::uuid, 12);
```

---

### 5. create_notification()

**Purpose**: Create a notification

**Signature**:
```sql
create_notification(
  p_user_id UUID,
  p_device_id UUID,
  p_type TEXT,
  p_message TEXT
) RETURNS UUID
```

**Usage**:
```sql
SELECT create_notification(
  'user-uuid'::uuid,
  'device-uuid'::uuid,
  'alert',
  'Overcurrent detected'
);
```

---

## Row Level Security (RLS)

### Policies

1. **users_own_data**: Users can only see their own user record
2. **devices_own_data**: Users can only see their own devices
3. **readings_own_data**: Users can only see readings from their devices
4. **aggregates_own_data**: Users can only see aggregates from their devices
5. **notifications_own_data**: Users can only see their own notifications
6. **alerts_own_data**: Users can only see alerts from their devices
7. **energy_prices_public_read**: Everyone can read energy prices
8. **daily_agg_public_read**: Everyone can read daily aggregates

---

## Relationships

### Foreign Keys

```
users (1) ──┬─→ (many) devices
            │         │
            │         ├─→ (many) raw_readings
            │         ├─→ (many) daily_aggregates
            │         └─→ (many) alerts
            │
            └─→ (many) notifications_log
```

### Cascade Deletes

- Deleting a user cascades to: devices, notifications_log
- Deleting a device cascades to: raw_readings, daily_aggregates, alerts, notifications_log

---

## Indexes

### Performance Indexes

| Table | Index | Columns | Purpose |
|-------|-------|---------|---------|
| users | users_email_idx | email | Fast email lookups |
| devices | devices_user_id_idx | user_id | Filter by user |
| devices | devices_device_eui_idx | device_eui | Find device by EUI |
| raw_readings | raw_readings_device_timestamp_idx | (device_id, timestamp DESC) | Time-series queries |
| raw_readings | raw_readings_timestamp_idx | timestamp DESC | Recent readings |
| energy_prices | energy_prices_timestamp_idx | timestamp DESC | Latest prices |
| daily_aggregates | daily_agg_device_date_idx | (device_id, date DESC) | Device history |
| daily_aggregates | daily_agg_date_idx | date DESC | Date-based queries |
| notifications_log | notifications_user_id_idx | user_id | User notifications |
| notifications_log | notifications_device_id_idx | device_id | Device notifications |
| notifications_log | notifications_created_at_idx | created_at DESC | Recent notifications |
| notifications_log | notif_read_idx | (read, created_at DESC) | Unread notifications |
| alerts | alerts_device_id_idx | device_id | Device alerts |
| alerts | alerts_created_at_idx | created_at DESC | Recent alerts |

---

## Data Types

### Common Data Types Used

- **UUID**: Unique identifiers (uuid_generate_v4())
- **TEXT**: Variable-length strings
- **DOUBLE PRECISION**: Floating-point numbers (voltage, current, power, etc.)
- **DATE**: Date values (YYYY-MM-DD)
- **TIMESTAMPTZ**: Timestamp with timezone (NOW())
- **BOOLEAN**: True/False values

---

## Constraints

### NOT NULL Constraints

| Table | Column | Reason |
|-------|--------|--------|
| users | email | Required for authentication |
| devices | user_id | Must belong to a user |
| devices | name | Device must have a name |
| raw_readings | device_id | Must belong to a device |
| raw_readings | timestamp | Must have a timestamp |
| energy_prices | price_per_kwh_zmw | Price is required |
| daily_aggregates | device_id | Must belong to a device |
| daily_aggregates | date | Must have a date |
| notifications_log | user_id | Must belong to a user |
| notifications_log | type | Notification type required |
| notifications_log | message | Message required |
| alerts | device_id | Must belong to a device |
| alerts | alert_type | Alert type required |
| alerts | message | Message required |

### UNIQUE Constraints

| Table | Column(s) | Reason |
|-------|-----------|--------|
| users | email | One email per user |
| devices | device_eui | Device EUI must be unique |
| daily_aggregates | (device_id, date) | One aggregate per device per day |

---

## Sample Queries

### Get Unread Notifications
```sql
SELECT type, message, created_at 
FROM notifications_log 
WHERE user_id = 'user-uuid'::uuid AND read = false
ORDER BY created_at DESC;
```

### Get Latest Price
```sql
SELECT price_per_kwh_zmw, tariff_type 
FROM energy_prices 
ORDER BY created_at DESC LIMIT 1;
```

### Get Device Consumption (Last 7 Days)
```sql
SELECT date, total_kwh, peak_power, avg_power, cost_estimated
FROM daily_aggregates
WHERE device_id = 'device-uuid'::uuid
  AND date > CURRENT_DATE - INTERVAL '7 days'
ORDER BY date DESC;
```

### Get Recent Readings
```sql
SELECT timestamp, voltage, current, power_w, energy_kwh
FROM raw_readings
WHERE device_id = 'device-uuid'::uuid
ORDER BY timestamp DESC LIMIT 100;
```

### Get Device Summary
```sql
SELECT * FROM device_summary;
```

### Get Alert Summary
```sql
SELECT * FROM alert_summary;
```

---

## API Endpoints (PostgREST)

### Notifications
```
GET /notifications_log?select=*&read=eq.false&order=created_at.desc&limit=10
```

### Prices
```
GET /energy_prices?select=*&order=created_at.desc&limit=10
```

### Readings
```
GET /raw_readings?select=*&order=timestamp.desc&limit=100
```

### Aggregates
```
GET /daily_aggregates?select=*&order=date.desc&limit=30
```

### Devices
```
GET /devices?select=*
```

### Users
```
GET /users?select=*
```

---

## Notes

1. All timestamps use UTC timezone (TIMESTAMPTZ)
2. Prices are in ZMW (Zambian Kwacha) per kWh
3. Power is in Watts (W)
4. Energy is in Kilowatt-hours (kWh)
5. Voltage is in Volts (V)
6. Current is in Amperes (A)
7. Frequency is in Hertz (Hz)
8. Power factor is a decimal (0.0 to 1.0)

---

## Maintenance

### Regular Tasks

1. **Vacuum**: `VACUUM ANALYZE;` (weekly)
2. **Reindex**: `REINDEX DATABASE postgres;` (monthly)
3. **Backup**: Daily backups recommended
4. **Monitor**: Check slow queries and index usage

### Cleanup

```sql
-- Delete old readings (older than 1 year)
DELETE FROM raw_readings 
WHERE timestamp < NOW() - INTERVAL '1 year';

-- Delete old aggregates (older than 2 years)
DELETE FROM daily_aggregates 
WHERE date < CURRENT_DATE - INTERVAL '2 years';

-- Delete old notifications (older than 3 months)
DELETE FROM notifications_log 
WHERE created_at < NOW() - INTERVAL '3 months';
```

---

**Last Updated**: April 8, 2024
**Version**: 1.0.0
**Status**: Complete
