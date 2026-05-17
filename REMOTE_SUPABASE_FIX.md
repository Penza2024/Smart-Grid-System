# Remote Supabase Connection Fix

## Issue
Your Supabase remote credentials are failing with:
```
FATAL: (ENOTFOUND) tenant/user postgres.thrzfrtqfaootnbitaud not found
```

This means either:
1. The credentials are expired/invalid
2. The project was deleted
3. The connection string is malformed

## Solution

### Step 1: Get Fresh Credentials from Supabase

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Go to **Settings → Database → Connection String**
4. Copy the connection string (it should look like):
   ```
   postgresql://postgres.[PASSWORD]@db.[PROJECT-ID].supabase.co:5432/postgres
   ```

### Step 2: Update Your Environment

Replace the credentials in `.env.local`:

```bash
# Get your actual credentials from Supabase dashboard
VITE_SUPABASE_URL=https://[YOUR-PROJECT-ID].supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=[YOUR-ANON-KEY]
VITE_API_URL=https://[YOUR-PROJECT-ID].supabase.co/rest/v1
DATABASE_URL=postgresql://postgres.[PASSWORD]@db.[YOUR-PROJECT-ID].supabase.co:5432/postgres
```

### Step 3: Test Connection

```bash
# Test with psql
psql postgresql://postgres:[PASSWORD]@db.[YOUR-PROJECT-ID].supabase.co:5432/postgres

# If successful, you should see:
# psql (15.x, server 15.x)
# Type "help" for help.
# postgres=>
```

### Step 4: Apply Schema via SQL Editor

Since `supabase db push` requires valid credentials, use the SQL editor instead:

1. Go to Supabase Dashboard → SQL Editor
2. Create a new query
3. Copy the entire contents of `sql/utility_analytics_schema.sql`
4. Paste into the SQL editor
5. Click "Run"

### Step 5: Verify Tables Created

In SQL Editor, run:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

You should see these new tables:
- customer_segments
- customer_classification
- demand_forecast
- grid_health_metrics
- anomaly_detection_log
- peak_demand_events
- renewable_integration
- pricing_strategy
- demand_response_program
- customer_enrollment
- grid_capacity_planning

### Step 6: Seed Initial Data

In SQL Editor, run the seed data script:

```sql
-- Insert customer segments
INSERT INTO public.customer_segments (segment_name, description, avg_daily_consumption_kwh, peak_hour_usage, typical_profile)
VALUES
  ('Residential', 'Typical household consumption', 15, '18:00-22:00', 'Evening peak, low daytime'),
  ('Commercial', 'Office and retail spaces', 50, '09:00-17:00', 'Daytime peak, low evening'),
  ('Industrial', 'Manufacturing and processing', 200, '06:00-18:00', 'Consistent high load'),
  ('Agricultural', 'Farming and irrigation', 30, '06:00-12:00', 'Morning peak for irrigation');

-- Insert pricing strategies
INSERT INTO public.pricing_strategy (strategy_name, description, base_rate_zmw, peak_multiplier, off_peak_discount, peak_hours, off_peak_hours, active)
VALUES
  ('Time-of-Use', 'Peak and off-peak pricing', 1.25, 1.5, 0.2, '18:00-22:00', '22:00-06:00', true),
  ('Flat Rate', 'Consistent pricing all day', 1.35, 1.0, 0.0, 'N/A', 'N/A', true);

-- Insert demand response programs
INSERT INTO public.demand_response_program (program_name, description, target_reduction_mw, incentive_per_kwh_zmw, enrolled_customers, active)
VALUES
  ('Peak Shaving', 'Reduce consumption during peak hours', 50, 0.50, 0, true),
  ('Load Shifting', 'Move consumption to off-peak hours', 30, 0.35, 0, true);

-- Insert sample grid capacity planning
INSERT INTO public.grid_capacity_planning (region_name, current_capacity_mw, peak_demand_mw, utilization_percentage, projected_growth_percentage, recommended_investment_zmw, priority_level)
VALUES
  ('North Zone', 500, 450, 90, 15, 50000000, 'HIGH'),
  ('South Zone', 300, 200, 67, 8, 15000000, 'MEDIUM'),
  ('East Zone', 400, 350, 88, 12, 40000000, 'HIGH'),
  ('West Zone', 250, 150, 60, 5, 5000000, 'LOW');
```

### Step 7: Generate Sample Data

```sql
-- Generate sample demand forecasts for next 7 days
INSERT INTO public.demand_forecast (forecast_date, forecast_hour, predicted_demand_mw, confidence_interval_low, confidence_interval_high)
SELECT
  CURRENT_DATE + (i || ' days')::interval,
  h,
  100 + (RANDOM() * 50),
  95 + (RANDOM() * 40),
  105 + (RANDOM() * 60)
FROM generate_series(0, 6) i
CROSS JOIN generate_series(0, 23) h;

-- Generate sample grid health metrics for last 30 days
INSERT INTO public.grid_health_metrics (measurement_date, measurement_hour, frequency_hz, voltage_stability_score, power_factor_avg, line_loss_percentage, equipment_stress_level)
SELECT
  CURRENT_DATE - (i || ' days')::interval,
  h,
  50 + (RANDOM() * 0.1),
  85 + (RANDOM() * 10),
  0.92 + (RANDOM() * 0.05),
  3 + (RANDOM() * 2),
  CASE WHEN RANDOM() < 0.7 THEN 'LOW' WHEN RANDOM() < 0.9 THEN 'MEDIUM' ELSE 'HIGH' END
FROM generate_series(0, 29) i
CROSS JOIN generate_series(0, 23) h;

-- Generate sample renewable integration data
INSERT INTO public.renewable_integration (measurement_date, measurement_hour, solar_generation_mw, wind_generation_mw, hydro_generation_mw, total_renewable_mw, renewable_percentage, grid_demand_mw, battery_charge_level_mwh)
SELECT
  CURRENT_DATE - (i || ' days')::interval,
  h,
  CASE WHEN h >= 6 AND h <= 18 THEN 20 + (RANDOM() * 30) ELSE 0 END,
  10 + (RANDOM() * 20),
  15 + (RANDOM() * 10),
  CASE WHEN h >= 6 AND h <= 18 THEN 45 + (RANDOM() * 50) ELSE 25 + (RANDOM() * 20) END,
  CASE WHEN h >= 6 AND h <= 18 THEN 30 + (RANDOM() * 20) ELSE 15 + (RANDOM() * 10) END,
  100 + (RANDOM() * 50),
  50 + (RANDOM() * 30)
FROM generate_series(0, 29) i
CROSS JOIN generate_series(0, 23) h;

-- Generate sample peak demand events
INSERT INTO public.peak_demand_events (event_date, event_hour, peak_demand_mw, contributing_factors, response_actions, cost_impact_zmw)
SELECT
  CURRENT_DATE - (i || ' days')::interval,
  h,
  120 + (RANDOM() * 40),
  ARRAY['High temperature', 'Industrial peak', 'Low renewable generation'],
  ARRAY['Activated DR program', 'Shifted flexible loads', 'Increased generation'],
  50000 + (RANDOM() * 100000)
FROM generate_series(0, 29) i
CROSS JOIN generate_series(18, 22) h
WHERE RANDOM() < 0.3;

-- Generate sample anomalies (requires existing devices)
-- Skip this if you don't have devices yet
INSERT INTO public.anomaly_detection_log (device_id, anomaly_type, severity, description, confidence_score, detected_at)
SELECT
  d.id,
  CASE WHEN RANDOM() < 0.4 THEN 'POWER_SPIKE' WHEN RANDOM() < 0.7 THEN 'LOW_POWER_FACTOR' ELSE 'FREQUENCY_DEVIATION' END,
  CASE WHEN RANDOM() < 0.5 THEN 'WARNING' ELSE 'INFO' END,
  'Detected unusual consumption pattern',
  0.75 + (RANDOM() * 0.2),
  CURRENT_TIMESTAMP - (RANDOM() * INTERVAL '7 days')
FROM public.devices d
WHERE RANDOM() < 0.2
LIMIT 50;
```

## Troubleshooting

### Still getting connection errors?

1. **Verify project exists**: Check Supabase dashboard - is your project still there?
2. **Check credentials**: Copy fresh credentials from dashboard
3. **Test with psql**: 
   ```bash
   psql postgresql://postgres:[PASSWORD]@db.[PROJECT-ID].supabase.co:5432/postgres
   ```
4. **Check firewall**: Ensure port 5432 is not blocked
5. **Verify password**: Make sure you copied the password correctly (special characters matter)

### Can't find credentials?

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Click your project
3. Go to **Settings** (bottom left)
4. Click **Database**
5. Scroll to **Connection String**
6. Select **URI** tab
7. Copy the full connection string

### Need to reset password?

1. In Supabase Dashboard → Settings → Database
2. Click **Reset database password**
3. Copy the new connection string
4. Update `.env.local`

## Next Steps

Once connected:
1. Verify tables exist in Supabase
2. Check sample data was inserted
3. Update your app's `.env.local` with correct credentials
4. Test the Utility Dashboard

---

**Need help?** Check the full implementation guide: `UTILITY_ANALYTICS_IMPLEMENTATION.md`
