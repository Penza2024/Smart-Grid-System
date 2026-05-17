# Deploy Grid Analytics to Remote Supabase

## Quick Deploy (Copy-Paste Method)

### Step 1: Open Supabase SQL Editor
1. Go to: https://app.supabase.com/project/[YOUR_PROJECT]/sql/new
2. You should see your project: `flfrkvrgfotiygkthqig`

### Step 2: Run Grid Analytics Tables Migration

Copy the entire contents of `sql/grid_analytics_tables.sql` and paste into Supabase SQL Editor, then click "Run".

This creates:
- ✅ grid_metrics
- ✅ location_clusters
- ✅ demand_forecast
- ✅ renewable_integration
- ✅ energy_efficiency_metrics
- ✅ grid_alerts
- ✅ area_analysis
- ✅ grid_decisions

### Step 3: Verify Tables Created

Run this query in SQL Editor:

```sql
SELECT tablename FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN (
  'grid_metrics', 'location_clusters', 'demand_forecast',
  'renewable_integration', 'energy_efficiency_metrics',
  'grid_alerts', 'area_analysis', 'grid_decisions'
)
ORDER BY tablename;
```

Should return 8 tables.

### Step 4: Insert Sample Data

Copy and run this SQL:

```sql
-- Grid Metrics
INSERT INTO public.grid_metrics (
  total_demand_mw, peak_demand_mw, average_demand_mw, demand_trend,
  grid_load_percentage, renewable_percentage, grid_stability
) VALUES (250.5, 350.0, 200.0, 'stable', 50.1, 25.0, 'stable');

-- Location Clusters
INSERT INTO public.location_clusters (
  name, latitude, longitude, device_count,
  total_demand_mw, average_demand_mw, peak_demand_mw,
  demand_density, renewable_capacity_mw
) VALUES
  ('Kabulonga', -15.3875, 28.3228, 5, 45.2, 9.04, 15.5, 45.2, 5.0),
  ('Northmead', -15.3650, 28.3450, 4, 38.5, 9.625, 12.8, 38.5, 3.5),
  ('Woodlands', -15.4100, 28.3100, 6, 52.3, 8.72, 18.2, 52.3, 6.0),
  ('Avondale', -15.3950, 28.2950, 3, 28.7, 9.57, 10.5, 28.7, 2.5),
  ('Lusaka Central', -15.3875, 28.2875, 8, 85.8, 10.725, 28.5, 85.8, 8.0);

-- Renewable Integration
INSERT INTO public.renewable_integration (
  solar_capacity_mw, wind_capacity_mw, hydro_capacity_mw,
  total_renewable_capacity_mw, current_renewable_generation_mw,
  utilization_rate_percentage, grid_integration_health, recommendations
) VALUES (100, 80, 120, 300, 180, 60.0, 'good',
  '["Maintain current renewable generation", "Monitor wind patterns"]');

-- Energy Efficiency Metrics
INSERT INTO public.energy_efficiency_metrics (
  average_power_factor, peak_load_hours, off_peak_utilization_percentage,
  demand_response_capacity_mw, efficiency_score, improvement_areas
) VALUES (0.92, '[18, 19, 20]', 25.5, 37.5, 85.0,
  '["Improve power factor to 0.95+", "Spread peak loads"]');

-- Grid Alerts
INSERT INTO public.grid_alerts (
  severity, type, title, message, affected_area, recommended_action, resolved
) VALUES
  ('warning', 'demand', 'High Demand Period', 'Grid demand approaching 75% capacity', 
   'Lusaka Central', 'Monitor demand closely', false),
  ('info', 'renewable', 'Solar Generation Peak', 'Solar generation at optimal levels', 
   'All Areas', 'Maximize solar utilization', false);

-- Area Analysis
INSERT INTO public.area_analysis (
  area_id, area_name, latitude, longitude, radius_km,
  device_count, total_capacity_mw, current_demand_mw,
  utilization_rate_percentage, growth_rate_percentage,
  renewable_integration_potential_percentage, recommendations
) VALUES
  ('kab-001', 'Kabulonga', -15.3875, 28.3228, 2.0, 5, 50.0, 45.2, 90.4, 5.2, 15.0, 
   '["Expand renewable capacity"]'),
  ('lus-001', 'Lusaka Central', -15.3875, 28.2875, 3.0, 8, 100.0, 85.8, 85.8, 8.5, 20.0, 
   '["Upgrade grid infrastructure"]');

-- Demand Forecast (24 hours)
WITH hours AS (
  SELECT generate_series(0, 23) as hour
)
INSERT INTO public.demand_forecast (
  forecast_timestamp, forecasted_demand_mw, confidence_percentage,
  renewable_availability_mw, grid_capacity_mw, recommendation
)
SELECT
  NOW() + (hour || ' hours')::interval,
  CASE 
    WHEN hour >= 18 AND hour <= 21 THEN 350 + (random() * 20 - 10)
    WHEN hour >= 7 AND hour <= 9 THEN 250 + (random() * 20 - 10)
    WHEN hour >= 22 OR hour <= 6 THEN 120 + (random() * 20 - 10)
    ELSE 150 + (random() * 20 - 10)
  END,
  85 - (hour * 2),
  50 + sin(hour::float / 24 * pi()) * 30,
  500,
  'Monitor demand'
FROM hours;
```

### Step 5: Verify Data Inserted

Run these queries:

```sql
SELECT COUNT(*) as grid_metrics_count FROM public.grid_metrics;
SELECT COUNT(*) as clusters_count FROM public.location_clusters;
SELECT COUNT(*) as forecast_count FROM public.demand_forecast;
SELECT COUNT(*) as renewable_count FROM public.renewable_integration;
SELECT COUNT(*) as efficiency_count FROM public.energy_efficiency_metrics;
SELECT COUNT(*) as alerts_count FROM public.grid_alerts;
SELECT COUNT(*) as area_count FROM public.area_analysis;
```

Expected results:
- grid_metrics_count: 1
- clusters_count: 5
- forecast_count: 24
- renewable_count: 1
- efficiency_count: 1
- alerts_count: 2
- area_count: 2

### Step 6: Start Dashboard

```bash
cd smart-grid-react
npm install
npm run dev
```

Open: http://localhost:5173

---

## Automated Deploy (Using psql)

If you have `psql` installed:

```bash
# Set Supabase connection details
export PGHOST="db.flfrkvrgfotiygkthqig.supabase.co"
export PGPORT="5432"
export PGUSER="postgres"
export PGPASSWORD="[YOUR_POSTGRES_PASSWORD]"
export PGDATABASE="postgres"

# Run migrations
psql -f sql/grid_analytics_tables.sql

# Verify
psql -c "SELECT COUNT(*) FROM pg_tables WHERE schemaname = 'public' AND tablename LIKE 'grid_%';"
```

---

## Verification Checklist

After deployment, verify:

- [ ] 8 new tables created
- [ ] Sample data inserted
- [ ] RLS policies enabled
- [ ] Dashboard loads without errors
- [ ] All tabs display data
- [ ] Map shows 5 clusters
- [ ] Alerts show 2 items
- [ ] Charts display correctly

---

## Troubleshooting

### Tables not created
- Check SQL syntax in Supabase SQL Editor
- Look for error messages
- Verify you're in the correct project

### Data not inserted
- Check that tables were created first
- Verify SQL syntax
- Check for constraint violations

### Dashboard shows no data
- Verify data was inserted
- Check browser console (F12)
- Verify Supabase credentials in .env
- Check network tab for failed requests

### RLS Policy errors
- Ensure you're logged in with authenticated user
- Check that RLS policies allow authenticated users
- Verify user has correct permissions

---

## Next Steps

1. ✅ Deploy tables to Supabase
2. ✅ Insert sample data
3. ✅ Start dashboard
4. ⏭️ Set up automated data updates
5. ⏭️ Implement real-time subscriptions
6. ⏭️ Add user authentication
7. ⏭️ Deploy to production

---

## Support

- Quick Start: GRID_DASHBOARD_QUICK_START.md
- Setup Guide: GRID_ANALYTICS_SETUP.md
- Complete Docs: GRID_DASHBOARD_COMPLETE.md

---

**Status:** Ready to Deploy ✅
