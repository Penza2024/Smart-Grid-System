# Grid Analytics Setup Guide

## Overview

The Smart Grid Management Dashboard now fetches all data from Supabase. This guide explains how to set up the required database tables and populate them with initial data.

## Step 1: Run Database Migrations

### 1.1 Run the Grid Analytics Tables Migration

1. Go to your Supabase project: https://app.supabase.com
2. Navigate to the SQL Editor
3. Create a new query
4. Copy the contents of `sql/grid_analytics_tables.sql`
5. Paste it into the SQL Editor
6. Click "Run"

This creates the following tables:
- `grid_metrics` - Real-time grid status
- `location_clusters` - Geographic grouping of devices
- `demand_forecast` - 24-hour ahead forecasts
- `renewable_integration` - Renewable energy sources status
- `energy_efficiency_metrics` - Grid efficiency metrics
- `grid_alerts` - Grid-level alerts
- `area_analysis` - Detailed analysis per geographic area
- `grid_decisions` - Historical record of grid management decisions

### 1.2 Verify Tables Were Created

Run this query to verify:

```sql
SELECT tablename FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN (
  'grid_metrics', 'location_clusters', 'demand_forecast', 'renewable_integration',
  'energy_efficiency_metrics', 'grid_alerts', 'area_analysis', 'grid_decisions'
)
ORDER BY tablename;
```

You should see 8 tables listed.

## Step 2: Populate Initial Data

### 2.1 Insert Grid Metrics

```sql
INSERT INTO public.grid_metrics (
  total_demand_mw, peak_demand_mw, average_demand_mw, demand_trend,
  grid_load_percentage, renewable_percentage, grid_stability
) VALUES (
  250.5, 350.0, 200.0, 'stable',
  50.1, 25.0, 'stable'
);
```

### 2.2 Insert Location Clusters

```sql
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
```

### 2.3 Insert Demand Forecast (24-hour)

```sql
-- Generate 24-hour forecast starting from now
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
  CASE 
    WHEN (CASE 
      WHEN hour >= 18 AND hour <= 21 THEN 350 + (random() * 20 - 10)
      WHEN hour >= 7 AND hour <= 9 THEN 250 + (random() * 20 - 10)
      WHEN hour >= 22 OR hour <= 6 THEN 120 + (random() * 20 - 10)
      ELSE 150 + (random() * 20 - 10)
    END) / 500 > 0.9 THEN 'CRITICAL: Activate emergency demand response'
    WHEN (CASE 
      WHEN hour >= 18 AND hour <= 21 THEN 350 + (random() * 20 - 10)
      WHEN hour >= 7 AND hour <= 9 THEN 250 + (random() * 20 - 10)
      WHEN hour >= 22 OR hour <= 6 THEN 120 + (random() * 20 - 10)
      ELSE 150 + (random() * 20 - 10)
    END) / 500 > 0.75 THEN 'WARNING: Prepare demand response measures'
    ELSE 'NORMAL: Grid operating within safe limits'
  END
FROM hours;
```

### 2.4 Insert Renewable Integration Data

```sql
INSERT INTO public.renewable_integration (
  solar_capacity_mw, wind_capacity_mw, hydro_capacity_mw,
  total_renewable_capacity_mw, current_renewable_generation_mw,
  utilization_rate_percentage, grid_integration_health, recommendations
) VALUES (
  100, 80, 120, 300, 180, 60.0, 'good',
  '["Maintain current renewable generation", "Monitor wind patterns", "Optimize solar output"]'
);
```

### 2.5 Insert Energy Efficiency Metrics

```sql
INSERT INTO public.energy_efficiency_metrics (
  average_power_factor, peak_load_hours, off_peak_utilization_percentage,
  demand_response_capacity_mw, efficiency_score, improvement_areas
) VALUES (
  0.92, '[18, 19, 20]', 25.5, 37.5, 85.0,
  '["Improve power factor to 0.95+", "Spread peak loads across more hours", "Increase off-peak utilization"]'
);
```

### 2.6 Insert Grid Alerts

```sql
INSERT INTO public.grid_alerts (
  severity, type, title, message, affected_area, recommended_action, resolved
) VALUES
  ('warning', 'demand', 'High Demand Period', 'Grid demand approaching 75% capacity', 'Lusaka Central', 'Monitor demand closely and prepare demand response', false),
  ('info', 'renewable', 'Solar Generation Peak', 'Solar generation at optimal levels', 'All Areas', 'Maximize solar utilization', false);
```

### 2.7 Insert Area Analysis

```sql
INSERT INTO public.area_analysis (
  area_id, area_name, latitude, longitude, radius_km,
  device_count, total_capacity_mw, current_demand_mw,
  utilization_rate_percentage, growth_rate_percentage,
  renewable_integration_potential_percentage, recommendations
) VALUES
  ('kab-001', 'Kabulonga', -15.3875, 28.3228, 2.0, 5, 50.0, 45.2, 90.4, 5.2, 15.0, '["Expand renewable capacity", "Implement demand response"]'),
  ('lus-001', 'Lusaka Central', -15.3875, 28.2875, 3.0, 8, 100.0, 85.8, 85.8, 8.5, 20.0, '["Upgrade grid infrastructure", "Increase renewable integration"]');
```

## Step 3: Verify Data

Run these queries to verify data was inserted:

```sql
-- Check grid metrics
SELECT COUNT(*) as grid_metrics_count FROM public.grid_metrics;

-- Check location clusters
SELECT COUNT(*) as clusters_count FROM public.location_clusters;

-- Check demand forecast
SELECT COUNT(*) as forecast_count FROM public.demand_forecast;

-- Check renewable integration
SELECT COUNT(*) as renewable_count FROM public.renewable_integration;

-- Check efficiency metrics
SELECT COUNT(*) as efficiency_count FROM public.energy_efficiency_metrics;

-- Check grid alerts
SELECT COUNT(*) as alerts_count FROM public.grid_alerts WHERE resolved = false;

-- Check area analysis
SELECT COUNT(*) as area_count FROM public.area_analysis;
```

## Step 4: Start the Dashboard

1. Navigate to the smart-grid-react directory:
   ```bash
   cd smart-grid-react
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Open your browser to `http://localhost:5173`

4. The dashboard will now fetch all data from Supabase

## Data Flow

```
Supabase Database
├── grid_metrics (real-time grid status)
├── location_clusters (geographic grouping)
├── demand_forecast (24-hour forecasts)
├── renewable_integration (renewable sources)
├── energy_efficiency_metrics (efficiency data)
├── grid_alerts (active alerts)
└── area_analysis (area-specific data)
        ↓
GridAnalyticsService (fetches from Supabase)
        ↓
GridManagementDashboard (displays data)
        ↓
React Components (render UI)
```

## Updating Data

To update grid metrics in real-time, insert new records into the tables:

```sql
-- Update grid metrics
INSERT INTO public.grid_metrics (
  total_demand_mw, peak_demand_mw, average_demand_mw, demand_trend,
  grid_load_percentage, renewable_percentage, grid_stability
) VALUES (
  260.0, 360.0, 210.0, 'increasing',
  52.0, 26.5, 'warning'
);

-- The dashboard will automatically fetch the latest record
```

## Troubleshooting

### No data appears in dashboard
1. Check that all tables were created: Run the verification query above
2. Check that data was inserted: Run the count queries
3. Check browser console for errors (F12 → Console)
4. Check Supabase logs for any errors

### RLS Policy Errors
If you see "permission denied" errors:
1. Ensure you're logged in with an authenticated user
2. Check that RLS policies allow authenticated users to read the tables
3. Run: `SELECT * FROM pg_policies WHERE schemaname = 'public';`

### Connection Errors
1. Verify `.env` file has correct Supabase credentials
2. Check that Supabase project is active
3. Verify network connectivity

## Next Steps

1. Set up automated data updates using Supabase Edge Functions
2. Create a data ingestion pipeline from ChirpStack
3. Implement real-time subscriptions for live updates
4. Add user authentication and role-based access control

## Support

For issues or questions:
1. Check Supabase documentation: https://supabase.com/docs
2. Review the TECHNICAL_SPECIFICATION.md for architecture details
3. Check the GridAnalyticsService implementation in `smart-grid-react/src/services/gridAnalyticsService.ts`
