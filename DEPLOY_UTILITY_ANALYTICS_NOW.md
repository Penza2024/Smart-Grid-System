# Deploy Utility Analytics - Quick Steps

## ⚡ Quick Fix (5 minutes)

### Step 1: Service Already Updated ✅
The API service has been updated to use the correct remote Supabase URL.

**File updated**: `smart-grid-react/src/services/utilityAnalyticsService.ts`

### Step 2: Deploy Database Schema (2 minutes)

1. Open [Supabase Dashboard](https://app.supabase.com)
2. Select project: **flfrkvrgfotiygkthqig**
3. Go to **SQL Editor** → **New Query**
4. Copy entire contents of: `sql/utility_analytics_schema_remote.sql`
5. Paste into SQL Editor
6. Click **Run**
7. Wait for "Success" message

### Step 3: Seed Initial Data (1 minute)

In the same SQL Editor, run this:

```sql
-- Insert customer segments
INSERT INTO public.customer_segments (segment_name, description, avg_daily_consumption_kwh, peak_hour_usage, typical_profile)
VALUES 
  ('Residential', 'Household consumers', 15.5, '18:00-22:00', 'Evening peak usage'),
  ('Commercial', 'Office and retail', 45.2, '09:00-17:00', 'Business hours peak'),
  ('Industrial', 'Manufacturing facilities', 250.0, '06:00-18:00', 'Continuous operation'),
  ('Agricultural', 'Farming operations', 30.0, '06:00-12:00', 'Morning irrigation');

-- Insert pricing strategies
INSERT INTO public.pricing_strategy (strategy_name, description, base_rate_zmw, peak_multiplier, off_peak_discount, peak_hours, off_peak_hours, active)
VALUES 
  ('Standard Rate', 'Fixed rate pricing', 2.50, 1.0, 0.0, '00:00-23:59', 'N/A', true),
  ('Time-of-Use', 'Peak and off-peak rates', 2.50, 1.5, 0.7, '18:00-22:00', '22:00-18:00', true);

-- Insert demand response programs
INSERT INTO public.demand_response_program (program_name, description, target_reduction_mw, incentive_per_kwh_zmw, enrolled_customers, active)
VALUES 
  ('Peak Shaving', 'Reduce consumption during peak hours', 50.0, 0.50, 150, true),
  ('Load Shifting', 'Shift consumption to off-peak hours', 30.0, 0.35, 200, true);

-- Insert grid capacity planning
INSERT INTO public.grid_capacity_planning (region_name, current_capacity_mw, peak_demand_mw, utilization_percentage, projected_growth_percentage, recommended_investment_zmw, priority_level)
VALUES 
  ('North Region', 500.0, 420.0, 84.0, 5.0, 50000000, 'HIGH'),
  ('South Region', 400.0, 320.0, 80.0, 3.0, 30000000, 'MEDIUM'),
  ('East Region', 300.0, 240.0, 80.0, 4.0, 25000000, 'MEDIUM'),
  ('West Region', 350.0, 280.0, 80.0, 2.0, 15000000, 'LOW');

-- Insert sample demand forecasts (next 7 days)
INSERT INTO public.demand_forecast (forecast_date, forecast_hour, predicted_demand_mw, confidence_interval_low, confidence_interval_high)
SELECT
  CURRENT_DATE + (d || ' days')::interval as forecast_date,
  h as forecast_hour,
  400 + (h * 5) + RANDOM() * 50 as predicted_demand_mw,
  380 + (h * 5) as confidence_interval_low,
  420 + (h * 5) as confidence_interval_high
FROM generate_series(0, 6) d
CROSS JOIN generate_series(0, 23) h
ON CONFLICT (forecast_date, forecast_hour) DO NOTHING;

-- Insert sample grid health metrics
INSERT INTO public.grid_health_metrics (measurement_date, measurement_hour, frequency_hz, voltage_stability_score, power_factor_avg, line_loss_percentage, equipment_stress_level)
SELECT
  CURRENT_DATE - (d || ' days')::interval as measurement_date,
  h as measurement_hour,
  50.0 + RANDOM() * 0.2 as frequency_hz,
  85 + RANDOM() * 10 as voltage_stability_score,
  0.95 + RANDOM() * 0.05 as power_factor_avg,
  2.5 + RANDOM() * 1.0 as line_loss_percentage,
  CASE WHEN RANDOM() < 0.3 THEN 'LOW' WHEN RANDOM() < 0.7 THEN 'MEDIUM' ELSE 'HIGH' END as equipment_stress_level
FROM generate_series(0, 6) d
CROSS JOIN generate_series(0, 23) h
ON CONFLICT (measurement_date, measurement_hour) DO NOTHING;

-- Insert sample renewable integration data
INSERT INTO public.renewable_integration (measurement_date, measurement_hour, solar_generation_mw, wind_generation_mw, hydro_generation_mw, total_renewable_mw, renewable_percentage, grid_demand_mw, battery_charge_level_mwh)
SELECT
  CURRENT_DATE - (d || ' days')::interval as measurement_date,
  h as measurement_hour,
  CASE WHEN h >= 6 AND h <= 18 THEN 50 + RANDOM() * 100 ELSE 0 END as solar_generation_mw,
  30 + RANDOM() * 40 as wind_generation_mw,
  20 + RANDOM() * 30 as hydro_generation_mw,
  CASE WHEN h >= 6 AND h <= 18 THEN 100 + RANDOM() * 170 ELSE 50 + RANDOM() * 70 END as total_renewable_mw,
  CASE WHEN h >= 6 AND h <= 18 THEN 25 + RANDOM() * 15 ELSE 15 + RANDOM() * 10 END as renewable_percentage,
  400 + (h * 5) + RANDOM() * 50 as grid_demand_mw,
  200 + RANDOM() * 100 as battery_charge_level_mwh
FROM generate_series(0, 6) d
CROSS JOIN generate_series(0, 23) h
ON CONFLICT (measurement_date, measurement_hour) DO NOTHING;

-- Insert sample peak demand events
INSERT INTO public.peak_demand_events (event_date, event_hour, peak_demand_mw, contributing_factors, response_actions, cost_impact_zmw)
SELECT
  CURRENT_DATE - (d || ' days')::interval as event_date,
  h as event_hour,
  450 + RANDOM() * 100 as peak_demand_mw,
  ARRAY['High temperature', 'Industrial peak', 'Commercial peak'] as contributing_factors,
  ARRAY['Load shedding', 'Demand response', 'Renewable boost'] as response_actions,
  50000 + RANDOM() * 100000 as cost_impact_zmw
FROM generate_series(0, 6) d
CROSS JOIN generate_series(17, 22) h
ON CONFLICT (event_date, event_hour) DO NOTHING;
```

### Step 4: Clear Cache & Reload

1. Open browser DevTools (F12)
2. Go to **Application** tab
3. Click **Clear site data**
4. Hard refresh: **Cmd+Shift+R** (Mac) or **Ctrl+Shift+R** (Windows)

### Step 5: Verify

1. Open Utility Analytics Dashboard
2. Check browser console (F12 → Console)
3. Should see **NO CORS errors**
4. All 7 tabs should load data:
   - ✅ Overview
   - ✅ Demand
   - ✅ Health
   - ✅ Anomalies
   - ✅ Renewable
   - ✅ Pricing
   - ✅ Capacity

---

## 🎯 What Was Fixed

| Issue | Fix |
|-------|-----|
| CORS errors | Updated service to use remote Supabase URL |
| Missing API key | Added default publishable key |
| Missing tables | Schema ready to deploy |
| No data | Seed data SQL provided |

---

## 📋 Checklist

- [ ] Step 1: Service updated ✅
- [ ] Step 2: Schema deployed to Supabase
- [ ] Step 3: Initial data seeded
- [ ] Step 4: Cache cleared & page reloaded
- [ ] Step 5: Dashboard verified working

---

## 🆘 If Still Having Issues

**Check 1: Verify tables exist**
- Go to Supabase Dashboard
- Click **Database** → **Tables**
- Should see: customer_segments, demand_forecast, grid_health_metrics, etc.

**Check 2: Verify data exists**
- Click on each table
- Should see rows of data

**Check 3: Check API key**
- Go to Supabase **Settings** → **API**
- Copy the **anon/public** key
- Update `.env.local` with the key
- Restart dev server

**Check 4: Test API directly**
```bash
curl -H "apikey: sb_publishable_b0vIXg-z2rrlO1P3SnUESQ_doSDaKuL" \
  https://flfrkvrgfotiygkthqig.supabase.co/rest/v1/customer_segments
```

---

## 📚 Related Docs

- [UTILITY_ANALYTICS_CORS_FIX.md](UTILITY_ANALYTICS_CORS_FIX.md) - Detailed explanation
- [UTILITY_ANALYTICS_QUICK_START.md](UTILITY_ANALYTICS_QUICK_START.md) - Dashboard guide
- [UTILITY_ANALYTICS_INDEX.md](UTILITY_ANALYTICS_INDEX.md) - Complete index

---

**Ready?** Start with Step 2 above! 🚀
