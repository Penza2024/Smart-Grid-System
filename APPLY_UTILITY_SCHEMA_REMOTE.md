# Apply Utility Analytics Schema to Remote Supabase

## Quick Steps

### Step 1: Get Your Supabase Credentials

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Click **Settings** (bottom left)
4. Click **Database**
5. Under "Connection String", select **URI** tab
6. Copy the connection string (looks like):
   ```
   postgresql://postgres.[PASSWORD]@db.[PROJECT-ID].supabase.co:5432/postgres
   ```

### Step 2: Update `.env.local`

Replace these values with your actual credentials:

```bash
# From Supabase Dashboard → Settings → API
VITE_SUPABASE_URL=https://[YOUR-PROJECT-ID].supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=[YOUR-ANON-KEY]

# From Supabase Dashboard → Settings → Database → Connection String
DATABASE_URL=postgresql://postgres.[PASSWORD]@db.[YOUR-PROJECT-ID].supabase.co:5432/postgres

# API endpoints
VITE_API_URL=https://[YOUR-PROJECT-ID].supabase.co/rest/v1
REACT_APP_API_URL=https://[YOUR-PROJECT-ID].supabase.co/rest/v1
```

### Step 3: Apply Schema via SQL Editor

**Option A: Using Supabase Dashboard (Easiest)**

1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Click **SQL Editor** (left sidebar)
4. Click **New Query**
5. Copy entire contents of `sql/utility_analytics_schema_remote.sql`
6. Paste into the editor
7. Click **Run** button
8. Wait for completion (should see "Success" message)

**Option B: Using psql Command Line**

```bash
# First, test connection
psql postgresql://postgres.[PASSWORD]@db.[YOUR-PROJECT-ID].supabase.co:5432/postgres

# If successful, run the schema
psql postgresql://postgres.[PASSWORD]@db.[YOUR-PROJECT-ID].supabase.co:5432/postgres < sql/utility_analytics_schema_remote.sql
```

### Step 4: Verify Tables Created

In Supabase SQL Editor, run:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%customer%' OR table_name LIKE '%demand%' OR table_name LIKE '%grid%' OR table_name LIKE '%renewable%' OR table_name LIKE '%pricing%'
ORDER BY table_name;
```

You should see:
- ✅ anomaly_detection_log
- ✅ customer_classification
- ✅ customer_enrollment
- ✅ customer_segments
- ✅ demand_forecast
- ✅ demand_response_program
- ✅ grid_capacity_planning
- ✅ grid_health_metrics
- ✅ peak_demand_events
- ✅ pricing_strategy
- ✅ renewable_integration

### Step 5: Seed Initial Data

In Supabase SQL Editor, run this script:

```sql
-- ============================================================================
-- SEED INITIAL DATA
-- ============================================================================

-- Insert customer segments
INSERT INTO public.customer_segments (segment_name, description, avg_daily_consumption_kwh, peak_hour_usage, typical_profile)
VALUES
  ('Residential', 'Typical household consumption', 15, '18:00-22:00', 'Evening peak, low daytime'),
  ('Commercial', 'Office and retail spaces', 50, '09:00-17:00', 'Daytime peak, low evening'),
  ('Industrial', 'Manufacturing and processing', 200, '06:00-18:00', 'Consistent high load'),
  ('Agricultural', 'Farming and irrigation', 30, '06:00-12:00', 'Morning peak for irrigation')
ON CONFLICT DO NOTHING;

-- Insert pricing strategies
INSERT INTO public.pricing_strategy (strategy_name, description, base_rate_zmw, peak_multiplier, off_peak_discount, peak_hours, off_peak_hours, active)
VALUES
  ('Time-of-Use', 'Peak and off-peak pricing', 1.25, 1.5, 0.2, '18:00-22:00', '22:00-06:00', true),
  ('Flat Rate', 'Consistent pricing all day', 1.35, 1.0, 0.0, 'N/A', 'N/A', true)
ON CONFLICT DO NOTHING;

-- Insert demand response programs
INSERT INTO public.demand_response_program (program_name, description, target_reduction_mw, incentive_per_kwh_zmw, enrolled_customers, active)
VALUES
  ('Peak Shaving', 'Reduce consumption during peak hours', 50, 0.50, 0, true),
  ('Load Shifting', 'Move consumption to off-peak hours', 30, 0.35, 0, true)
ON CONFLICT DO NOTHING;

-- Insert sample grid capacity planning
INSERT INTO public.grid_capacity_planning (region_name, current_capacity_mw, peak_demand_mw, utilization_percentage, projected_growth_percentage, recommended_investment_zmw, priority_level)
VALUES
  ('North Zone', 500, 450, 90, 15, 50000000, 'HIGH'),
  ('South Zone', 300, 200, 67, 8, 15000000, 'MEDIUM'),
  ('East Zone', 400, 350, 88, 12, 40000000, 'HIGH'),
  ('West Zone', 250, 150, 60, 5, 5000000, 'LOW')
ON CONFLICT DO NOTHING;
```

### Step 6: Generate Sample Data

In Supabase SQL Editor, run:

```sql
-- ============================================================================
-- GENERATE SAMPLE DATA (7 days of forecasts)
-- ============================================================================

INSERT INTO public.demand_forecast (forecast_date, forecast_hour, predicted_demand_mw, confidence_interval_low, confidence_interval_high)
SELECT
  CURRENT_DATE + (i || ' days')::interval,
  h,
  100 + (RANDOM() * 50),
  95 + (RANDOM() * 40),
  105 + (RANDOM() * 60)
FROM generate_series(0, 6) i
CROSS JOIN generate_series(0, 23) h
ON CONFLICT DO NOTHING;

-- ============================================================================
-- GENERATE SAMPLE GRID HEALTH METRICS (30 days)
-- ============================================================================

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
CROSS JOIN generate_series(0, 23) h
ON CONFLICT DO NOTHING;

-- ============================================================================
-- GENERATE SAMPLE RENEWABLE INTEGRATION DATA (30 days)
-- ============================================================================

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
CROSS JOIN generate_series(0, 23) h
ON CONFLICT DO NOTHING;

-- ============================================================================
-- GENERATE SAMPLE PEAK DEMAND EVENTS (30 days, 30% of peak hours)
-- ============================================================================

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
WHERE RANDOM() < 0.3
ON CONFLICT DO NOTHING;
```

### Step 7: Verify Data Inserted

In Supabase SQL Editor, run:

```sql
-- Check customer segments
SELECT COUNT(*) as segment_count FROM public.customer_segments;

-- Check demand forecasts
SELECT COUNT(*) as forecast_count FROM public.demand_forecast;

-- Check grid health metrics
SELECT COUNT(*) as health_count FROM public.grid_health_metrics;

-- Check renewable integration
SELECT COUNT(*) as renewable_count FROM public.renewable_integration;

-- Check peak demand events
SELECT COUNT(*) as peak_count FROM public.peak_demand_events;

-- Check pricing strategies
SELECT COUNT(*) as pricing_count FROM public.pricing_strategy;

-- Check capacity planning
SELECT COUNT(*) as capacity_count FROM public.grid_capacity_planning;
```

Expected results:
- segment_count: 4
- forecast_count: 168 (7 days × 24 hours)
- health_count: 720 (30 days × 24 hours)
- renewable_count: 720 (30 days × 24 hours)
- peak_count: ~180 (30% of 600 peak hours)
- pricing_count: 2
- capacity_count: 4

### Step 8: Test API Access

```bash
# Test with curl (replace with your actual URL and key)
curl -H "Authorization: Bearer [YOUR-ANON-KEY]" \
  "https://[YOUR-PROJECT-ID].supabase.co/rest/v1/customer_segments" \
  -H "apikey: [YOUR-ANON-KEY]"

# Should return JSON array of segments
```

### Step 9: Update App Configuration

Update your `.env.local`:

```bash
# Supabase Remote Configuration
VITE_SUPABASE_URL=https://[YOUR-PROJECT-ID].supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=[YOUR-ANON-KEY]
VITE_API_URL=https://[YOUR-PROJECT-ID].supabase.co/rest/v1
REACT_APP_API_URL=https://[YOUR-PROJECT-ID].supabase.co/rest/v1
DATABASE_URL=postgresql://postgres.[PASSWORD]@db.[YOUR-PROJECT-ID].supabase.co:5432/postgres
```

### Step 10: Start Your App

```bash
cd smart-grid-react
npm install recharts  # If not already installed
npm run dev
```

Navigate to: `http://localhost:5173/utility`

---

## Troubleshooting

### Error: "tenant/user not found"
- Your credentials are invalid or expired
- Get fresh credentials from Supabase Dashboard
- Update `.env.local` with new credentials

### Error: "permission denied"
- Check RLS policies are correct
- Verify user is authenticated
- Check API key has correct permissions

### No data appearing in dashboard
- Verify sample data was inserted (run verification queries)
- Check browser console for API errors
- Ensure `.env.local` has correct URLs and keys
- Try refreshing the page

### Charts not rendering
- Verify Recharts is installed: `npm list recharts`
- Check browser console for errors
- Ensure data format matches expected schema

### Slow performance
- Add indexes to frequently queried columns
- Implement pagination for large datasets
- Cache frequently accessed data
- Consider materialized views for complex queries

---

## File Locations

- **Schema**: `sql/utility_analytics_schema_remote.sql`
- **Service**: `smart-grid-react/src/services/utilityAnalyticsService.ts`
- **Component**: `smart-grid-react/src/components/UtilityDashboard.tsx`
- **Styles**: `smart-grid-react/src/styles/utility-dashboard.css`
- **Config**: `.env.local`

---

## Next Steps

1. ✅ Apply schema to remote Supabase
2. ✅ Seed initial data
3. ✅ Generate sample data
4. ✅ Update app configuration
5. ✅ Start app and test dashboard
6. 📊 Connect real sensor data
7. 🤖 Implement ML models for forecasting
8. 📧 Set up alerts and notifications
9. 📱 Build mobile companion app
10. 🔗 Integrate with external systems

---

## Support

For detailed implementation guide: `UTILITY_ANALYTICS_IMPLEMENTATION.md`
For quick start: `UTILITY_ANALYTICS_QUICK_START.md`
For connection troubleshooting: `REMOTE_SUPABASE_FIX.md`

**You're ready to go!** 🚀
