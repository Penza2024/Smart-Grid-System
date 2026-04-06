# SQL Setup Guide

Your Smart Grid System requires database functions to be created in Supabase. Follow these steps carefully.

## ⚠️ IMPORTANT: Fix Infinite Recursion Issue (if you've run migration.sql before)

If you previously ran migration.sql and are seeing "infinite recursion detected in policy for relation 'users'" errors:

1. Go to your Supabase project dashboard: https://app.supabase.com
2. Click **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy and run this fix script:

```sql
-- Drop problematic policies that cause infinite recursion
DROP POLICY IF EXISTS users_admin_all ON public.users;
DROP POLICY IF EXISTS devices_owner_rw ON public.devices;
DROP POLICY IF EXISTS readings_owner_r ON public.readings;
DROP POLICY IF EXISTS alerts_owner_r ON public.alerts;
DROP POLICY IF EXISTS devices_admin_all ON public.devices;
DROP POLICY IF EXISTS readings_admin_all ON public.readings;
DROP POLICY IF EXISTS alerts_admin_all ON public.alerts;
```

5. Click **Run**
6. Then proceed to Step 1 below

## Step 1: Create Base Schema & Policies

1. Go to your Supabase project dashboard: https://app.supabase.com
2. Click **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the entire contents of `/sql/migration.sql` from this project
5. Paste it into the SQL editor
6. Click **Run** (or press Cmd+Enter)
7. Wait for the query to complete successfully ✅

## Step 2: Create Energy Aggregation Functions

1. In the same SQL Editor, click **New Query** again
2. Copy the entire contents of `/sql/energy_functions.sql` from this project
3. Paste it into the SQL editor
4. Click **Run** (or press Cmd+Enter)
5. Wait for the query to complete successfully

## What Gets Created

### Tables
- `users` - User accounts and roles
- `devices` - IoT devices with location
- `readings` - Time-series power/voltage/current data
- `alerts` - Device alerts and notifications
- `locations` - Named locations
- `device_location_history` - GPS history
- `settings` - Configuration key-value pairs

### Row-Level Security (RLS) Policies
- Public read access to devices and readings (for the dashboard)
- Admin full access
- Owner-based access control

### RPC Functions

**Basic Functions (in migration.sql):**
- `get_latest_readings_with_coords()` - Latest reading from each device with location
- `get_latest_readings_in_bbox(lat_min, lat_max, lon_min, lon_max)` - Latest readings in geographic bounds

**Energy Aggregation Functions (in energy_functions.sql):**
- `get_hourly_energy_aggregation(start_time, hours)` - Hourly average power for grid-wide chart
- `get_daily_energy_totals(start_date, days)` - Daily totals for grid-wide chart
- `get_device_hourly_energy(device_id, start_time, hours)` - Device-specific hourly data
- `get_device_daily_energy(device_id, start_date, days)` - Device-specific daily data

## Troubleshooting

### "Function already exists" error
This is normal. The `CREATE OR REPLACE` statement will update existing functions.

### "Function not found" in app
If you see 404 errors for RPC functions:
1. Verify both SQL files were executed successfully
2. Check that no errors appeared in the SQL editor
3. Try refreshing your browser (Cmd+R or F5)
4. Clear browser cache if errors persist

### "Permission denied" errors
1. Make sure RLS policies were created (Step 1 above)
2. Verify you're using the correct Supabase URL and anon key
3. Check that the `readings` policy allows public read: `readings_public_read`

## Verify Everything Works

After running both SQL files:

1. Your app dashboard should load sensor data
2. The Energy Charts tab should display 24-hour, 7-day, and 30-day charts
3. No 404 errors should appear in the browser console
4. Console logs should show: "✓ Edge function succeeded" or "✓ RPC succeeded"

## Need Help?

- Check Supabase docs: https://supabase.com/docs/guides/api
- View RLS policies in Supabase dashboard under **Database** → **Policies**
- View functions in **Database** → **Functions**
