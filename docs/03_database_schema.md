# Database Schema

**Backend:** Supabase Cloud (PostgreSQL)  
**Project URL:** `https://flfrkvrgfotiygkthqig.supabase.co`  
**Authoritative schema file:** `sql/migration.sql`  
**Consumer app extras:** `sql/consumer_app_setup.sql` (run after migration.sql)

---

## Enum Types

```sql
CREATE TYPE user_role     AS ENUM ('admin', 'engineer', 'client');
CREATE TYPE device_status AS ENUM ('active', 'inactive', 'error');
CREATE TYPE alert_type    AS ENUM ('overvoltage', 'overcurrent', 'gps_loss', 'offline');
CREATE TYPE alert_severity AS ENUM ('low', 'medium', 'high', 'critical');
```

---

## Core Tables

### `users`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | uuid_generate_v4() |
| email | text UNIQUE NOT NULL | |
| full_name | text | |
| role | user_role | default 'client' |
| organization | text | |
| created_at | timestamptz | default now() |

### `devices`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| user_id | uuid FK → users.id | CASCADE DELETE |
| device_name | text NOT NULL | |
| dev_eui | text UNIQUE | LoRaWAN Device EUI |
| app_eui | text | LoRaWAN App EUI |
| latitude | float8 | GPS latitude |
| longitude | float8 | GPS longitude |
| status | device_status | default 'active' |
| created_at | timestamptz | |
| name | text | Added by consumer_app_setup.sql; synced from device_name |
| location | text | Added by consumer_app_setup.sql |
| device_type | text | Added by consumer_app_setup.sql |

### `readings`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| device_id | uuid FK → devices.id | CASCADE DELETE |
| voltage | float8 | Volts |
| current | float8 | Amps |
| power | float8 | Watts |
| energy | float8 | kWh |
| frequency | float8 | Hz |
| power_factor | float8 | 0–1 |
| recorded_at | timestamptz | NOT NULL; index target |

> **Note:** Column was originally named `timestamp`; renamed to `recorded_at` in migration.sql to avoid reserved-word conflicts.

### `alerts`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| device_id | uuid FK → devices.id | |
| alert_type | alert_type | |
| severity | alert_severity | |
| message | text | |
| resolved | boolean | default false |
| created_at | timestamptz | |

### `device_location_history`
| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| device_id | uuid FK → devices.id | |
| latitude | float8 | |
| longitude | float8 | |
| recorded_at | timestamptz | Index target |

---

## Consumer App Tables (created by `sql/consumer_app_setup.sql`)

### `daily_aggregates`
Pre-computed daily energy totals per device.

| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| device_id | uuid FK → devices.id | |
| date | date | |
| total_energy_kwh | float8 | |
| avg_power_w | float8 | |
| peak_power_w | float8 | |
| min_voltage | float8 | |
| max_voltage | float8 | |
| created_at | timestamptz | |

### `energy_prices`
ZMW electricity tariff history.

| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| price_per_kwh_zmw | float8 | NOT NULL |
| valid_from | timestamptz | |
| valid_to | timestamptz | nullable (current price) |
| created_at | timestamptz | |

> **Critical field name:** `price_per_kwh_zmw` — frontend was previously broken querying wrong field `price_per_kwh`.

### `notifications_log`
Consumer alert records.

| Column | Type | Notes |
|--------|------|-------|
| id | uuid PK | |
| device_id | uuid FK → devices.id | |
| user_id | uuid FK → users.id | |
| message | text | |
| type | text | e.g. 'high_usage', 'outage' |
| read | boolean | default false |
| created_at | timestamptz | |

---

## Views

### `raw_readings`
Maps `readings` column names to the field names expected by frontend components. Created by `sql/consumer_app_setup.sql`.

```sql
CREATE OR REPLACE VIEW public.raw_readings AS
SELECT
  id,
  device_id,
  voltage,
  current,
  power        AS power_w,
  energy       AS energy_kwh,
  frequency,
  power_factor,
  recorded_at  AS timestamp
FROM public.readings;
```

---

## Indexes

```sql
CREATE INDEX readings_device_time_idx      ON readings (device_id, recorded_at DESC);
CREATE INDEX dlh_device_time_idx           ON device_location_history (device_id, recorded_at DESC);
```

---

## Row-Level Security (RLS)

All tables have RLS enabled. Policy summary:

| Table | Policy |
|-------|--------|
| `users` | Users can only SELECT/UPDATE their own row |
| `devices` | Users can SELECT devices linked to their user_id |
| `readings` | Users can SELECT readings for their devices |
| `alerts` | Users can SELECT/UPDATE alerts for their devices |
| `daily_aggregates` | Users can SELECT aggregates for their devices |
| `energy_prices` | All authenticated users can SELECT |
| `notifications_log` | Users can SELECT/UPDATE their own notifications |

RLS fix scripts (applied when policies were broken): `fix-rls-policies.sql`, `fix-devices-rls.sql`, `sql/fix_sensor_map_rls.sql`

---

## Edge Functions

### `supabase/functions/ingest-chirpstack/index.ts`
- **Trigger:** HTTP POST from ChirpStack HTTP integration
- **Auth:** Service role key (bypasses RLS)
- **Logic:** Extracts `devEui` from payload → looks up `devices.id` → inserts into `readings`
- **Deploy:** `supabase functions deploy ingest-chirpstack`

### `supabase/functions/authenticate-consumer/index.ts`
- **Trigger:** HTTP POST from consumer app login
- **Auth:** Anon key in `apikey` header
- **Logic:** Validates meter number + password → signs JWT with `SUPABASE_JWT_SECRET` → returns token + user object
- **Deploy:** `supabase functions deploy authenticate-consumer`
- **Test credentials:** METER-001 / password123

### `supabase/functions/data/` (legacy)
- Early data query function; superseded by direct REST API calls from frontend.

---

## SQL File Index

| File | Purpose |
|------|---------|
| `sql/migration.sql` | Authoritative schema — run first |
| `sql/consumer_app_setup.sql` | Consumer app extras: views, extra tables, device columns |
| `sql/complete_schema.sql` | Combined all-in-one schema (alternative to running both above) |
| `sql/grid_analytics_tables.sql` | Grid analytics extended tables |
| `sql/utility_analytics_schema_remote.sql` | Utility analytics schema for remote Supabase |
| `sql/lusaka_sensors_seed.sql` | Seed data: Lusaka area sensor locations |
| `sql/energy_functions.sql` | PostgreSQL functions for energy calculations |
| `sql/energy_monitoring_extensions.sql` | Extensions (timescaledb, pg_stat_statements) |
| `fix-rls-policies.sql` | RLS policy fixes applied during debugging |
| `fix-devices-rls.sql` | Devices-table RLS fix |
| `fix-jwt-auth.sql` | JWT secret configuration fix |
| `DASHBOARD_TEST_DATA_COMPLETE.sql` | Test data insertion for development |

---

## Data Insertion Scripts

| Script | Purpose |
|--------|---------|
| `insert-lusaka-data.js` | Inserts Lusaka residential sensor seed data |
| `insert-week-data.js` | Inserts a week of synthetic readings for all devices |
| `sensor-simulator.js` | Continuous synthetic data feed for testing |
| `cleanup-and-insert-lusaka-data.js` | Clean slate + fresh seed |
| `reset-and-insert-lusaka-data.js` | Hard reset + re-seed |
