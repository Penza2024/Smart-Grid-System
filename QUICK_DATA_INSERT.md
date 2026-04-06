# 🚀 Quick Data Insertion Guide

The REST API is having issues. Here's the fastest way to insert test data directly into the database.
pos
## Method 1: Direct SQL Insert (Fastest)

### Step 1: Connect to Database

```bash
psql -h localhost -U postgres -d postgres
```

### Step 2: Insert Test Data

Copy and paste this SQL:

```sql
-- First, get the user ID
SELECT id FROM public.users WHERE email = 'admin@smartgrid.local';

-- Copy the ID from above, then insert a device
INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude)
VALUES (
  'PASTE_USER_ID_HERE',
  'Test Meter',
  'TEST-001',
  'Test Location',
  -15.3875,
  28.3228
);

-- Get the device ID
SELECT id FROM public.devices WHERE name = 'Test Meter';

-- Insert 24 hours of test readings (copy the device ID from above)
INSERT INTO public.raw_readings (device_id, voltage, current, power_w, energy_kwh, power_factor, frequency, timestamp)
VALUES
  ('PASTE_DEVICE_ID_HERE', 230.5, 5.2, 1196, 24.5, 0.98, 50.0, NOW() - INTERVAL '23 hours'),
  ('PASTE_DEVICE_ID_HERE', 231.2, 5.1, 1180, 24.6, 0.98, 50.0, NOW() - INTERVAL '22 hours'),
  ('PASTE_DEVICE_ID_HERE', 229.8, 5.3, 1210, 24.4, 0.98, 50.0, NOW() - INTERVAL '21 hours'),
  ('PASTE_DEVICE_ID_HERE', 230.1, 5.2, 1195, 24.5, 0.98, 50.0, NOW() - INTERVAL '20 hours'),
  ('PASTE_DEVICE_ID_HERE', 230.9, 5.1, 1185, 24.6, 0.98, 50.0, NOW() - INTERVAL '19 hours'),
  ('PASTE_DEVICE_ID_HERE', 230.3, 5.2, 1200, 24.5, 0.98, 50.0, NOW() - INTERVAL '18 hours'),
  ('PASTE_DEVICE_ID_HERE', 231.0, 5.0, 1170, 24.7, 0.98, 50.0, NOW() - INTERVAL '17 hours'),
  ('PASTE_DEVICE_ID_HERE', 229.5, 5.4, 1220, 24.3, 0.98, 50.0, NOW() - INTERVAL '16 hours'),
  ('PASTE_DEVICE_ID_HERE', 230.7, 5.1, 1190, 24.6, 0.98, 50.0, NOW() - INTERVAL '15 hours'),
  ('PASTE_DEVICE_ID_HERE', 230.2, 5.2, 1205, 24.4, 0.98, 50.0, NOW() - INTERVAL '14 hours'),
  ('PASTE_DEVICE_ID_HERE', 231.1, 5.0, 1175, 24.7, 0.98, 50.0, NOW() - INTERVAL '13 hours'),
  ('PASTE_DEVICE_ID_HERE', 229.9, 5.3, 1215, 24.3, 0.98, 50.0, NOW() - INTERVAL '12 hours'),
  ('PASTE_DEVICE_ID_HERE', 230.4, 5.2, 1200, 24.5, 0.98, 50.0, NOW() - INTERVAL '11 hours'),
  ('PASTE_DEVICE_ID_HERE', 230.8, 5.1, 1185, 24.6, 0.98, 50.0, NOW() - INTERVAL '10 hours'),
  ('PASTE_DEVICE_ID_HERE', 229.6, 5.4, 1225, 24.2, 0.98, 50.0, NOW() - INTERVAL '9 hours'),
  ('PASTE_DEVICE_ID_HERE', 230.5, 5.2, 1195, 24.5, 0.98, 50.0, NOW() - INTERVAL '8 hours'),
  ('PASTE_DEVICE_ID_HERE', 231.2, 5.0, 1170, 24.7, 0.98, 50.0, NOW() - INTERVAL '7 hours'),
  ('PASTE_DEVICE_ID_HERE', 230.0, 5.3, 1210, 24.4, 0.98, 50.0, NOW() - INTERVAL '6 hours'),
  ('PASTE_DEVICE_ID_HERE', 230.6, 5.2, 1200, 24.5, 0.98, 50.0, NOW() - INTERVAL '5 hours'),
  ('PASTE_DEVICE_ID_HERE', 231.0, 5.1, 1180, 24.6, 0.98, 50.0, NOW() - INTERVAL '4 hours'),
  ('PASTE_DEVICE_ID_HERE', 229.8, 5.3, 1220, 24.3, 0.98, 50.0, NOW() - INTERVAL '3 hours'),
  ('PASTE_DEVICE_ID_HERE', 230.3, 5.2, 1205, 24.4, 0.98, 50.0, NOW() - INTERVAL '2 hours'),
  ('PASTE_DEVICE_ID_HERE', 230.9, 5.1, 1190, 24.6, 0.98, 50.0, NOW() - INTERVAL '1 hour'),
  ('PASTE_DEVICE_ID_HERE', 230.5, 5.2, 1196, 24.5, 0.98, 50.0, NOW());

-- Verify data was inserted
SELECT COUNT(*) FROM public.raw_readings;
SELECT * FROM public.raw_readings ORDER BY timestamp DESC LIMIT 5;
```

### Step 3: Exit psql

```
\q
```

## Method 2: Using a SQL File

### Step 1: Create a file `insert_data.sql`

```bash
cat > insert_data.sql << 'EOF'
-- Get IDs
SELECT id as user_id FROM public.users WHERE email = 'admin@smartgrid.local' LIMIT 1;
SELECT id as device_id FROM public.devices WHERE name = 'Test Meter' LIMIT 1;

-- Insert device if it doesn't exist
INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude)
SELECT id, 'Test Meter', 'TEST-001', 'Test Location', -15.3875, 28.3228
FROM public.users
WHERE email = 'admin@smartgrid.local'
ON CONFLICT DO NOTHING;

-- Insert 24 readings
INSERT INTO public.raw_readings (device_id, voltage, current, power_w, energy_kwh, power_factor, frequency, timestamp)
SELECT id, 230.5, 5.2, 1196, 24.5, 0.98, 50.0, NOW() - INTERVAL '23 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 231.2, 5.1, 1180, 24.6, 0.98, 50.0, NOW() - INTERVAL '22 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 229.8, 5.3, 1210, 24.4, 0.98, 50.0, NOW() - INTERVAL '21 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 230.1, 5.2, 1195, 24.5, 0.98, 50.0, NOW() - INTERVAL '20 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 230.9, 5.1, 1185, 24.6, 0.98, 50.0, NOW() - INTERVAL '19 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 230.3, 5.2, 1200, 24.5, 0.98, 50.0, NOW() - INTERVAL '18 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 231.0, 5.0, 1170, 24.7, 0.98, 50.0, NOW() - INTERVAL '17 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 229.5, 5.4, 1220, 24.3, 0.98, 50.0, NOW() - INTERVAL '16 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 230.7, 5.1, 1190, 24.6, 0.98, 50.0, NOW() - INTERVAL '15 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 230.2, 5.2, 1205, 24.4, 0.98, 50.0, NOW() - INTERVAL '14 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 231.1, 5.0, 1175, 24.7, 0.98, 50.0, NOW() - INTERVAL '13 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 229.9, 5.3, 1215, 24.3, 0.98, 50.0, NOW() - INTERVAL '12 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 230.4, 5.2, 1200, 24.5, 0.98, 50.0, NOW() - INTERVAL '11 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 230.8, 5.1, 1185, 24.6, 0.98, 50.0, NOW() - INTERVAL '10 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 229.6, 5.4, 1225, 24.2, 0.98, 50.0, NOW() - INTERVAL '9 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 230.5, 5.2, 1195, 24.5, 0.98, 50.0, NOW() - INTERVAL '8 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 231.2, 5.0, 1170, 24.7, 0.98, 50.0, NOW() - INTERVAL '7 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 230.0, 5.3, 1210, 24.4, 0.98, 50.0, NOW() - INTERVAL '6 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 230.6, 5.2, 1200, 24.5, 0.98, 50.0, NOW() - INTERVAL '5 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 231.0, 5.1, 1180, 24.6, 0.98, 50.0, NOW() - INTERVAL '4 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 229.8, 5.3, 1220, 24.3, 0.98, 50.0, NOW() - INTERVAL '3 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 230.3, 5.2, 1205, 24.4, 0.98, 50.0, NOW() - INTERVAL '2 hours'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 230.9, 5.1, 1190, 24.6, 0.98, 50.0, NOW() - INTERVAL '1 hour'
FROM public.devices WHERE name = 'Test Meter'
UNION ALL
SELECT id, 230.5, 5.2, 1196, 24.5, 0.98, 50.0, NOW()
FROM public.devices WHERE name = 'Test Meter';

-- Verify
SELECT COUNT(*) as total_readings FROM public.raw_readings;
EOF
```

### Step 2: Run the SQL file

```bash
psql -h localhost -U postgres -d postgres -f insert_data.sql
```

## Verify Data Was Inserted

```bash
# Connect to database
psql -h localhost -U postgres -d postgres

# Check devices
SELECT * FROM public.devices;

# Check readings
SELECT COUNT(*) FROM public.raw_readings;
SELECT * FROM public.raw_readings ORDER BY timestamp DESC LIMIT 5;

# Exit
\q
```

## Then Restart the Application

```bash
npm run dev
```

Open http://localhost:5173 and go to "Charts" tab - you should see your data!

---

**Choose Method 1 or 2 above and insert the data!**
