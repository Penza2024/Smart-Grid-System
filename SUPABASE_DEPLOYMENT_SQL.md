# Supabase Deployment - Copy-Paste SQL

## Instructions

1. Go to: https://app.supabase.com/project/flfrkvrgfotiygkthqig/sql/new
2. Copy each SQL block below
3. Paste into Supabase SQL Editor
4. Click "Run"
5. Verify success

---

## Query 1: Create Grid Analytics Tables

**Copy and paste this entire block:**

```sql
-- Smart Grid Analytics Tables
-- Additional tables for grid-level metrics, forecasts, and renewable integration

-- ============================================================================
-- GRID METRICS TABLE (Real-time grid status)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.grid_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  total_demand_mw DOUBLE PRECISION NOT NULL,
  peak_demand_mw DOUBLE PRECISION NOT NULL,
  average_demand_mw DOUBLE PRECISION NOT NULL,
  demand_trend TEXT CHECK (demand_trend IN ('increasing', 'decreasing', 'stable')),
  grid_load_percentage DOUBLE PRECISION NOT NULL,
  renewable_percentage DOUBLE PRECISION NOT NULL,
  grid_stability TEXT CHECK (grid_stability IN ('stable', 'warning', 'critical')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS grid_metrics_timestamp_idx ON public.grid_metrics(timestamp DESC);

-- ============================================================================
-- LOCATION CLUSTERS TABLE (Geographic grouping of devices)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.location_clusters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  device_count INTEGER DEFAULT 0,
  total_demand_mw DOUBLE PRECISION DEFAULT 0,
  average_demand_mw DOUBLE PRECISION DEFAULT 0,
  peak_demand_mw DOUBLE PRECISION DEFAULT 0,
  demand_density DOUBLE PRECISION DEFAULT 0,
  renewable_capacity_mw DOUBLE PRECISION DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS location_clusters_name_idx ON public.location_clusters(name);
CREATE INDEX IF NOT EXISTS location_clusters_coords_idx ON public.location_clusters(latitude, longitude);

-- ============================================================================
-- DEMAND FORECAST TABLE (24-hour ahead forecasts)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.demand_forecast (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  forecast_timestamp TIMESTAMPTZ NOT NULL,
  forecasted_demand_mw DOUBLE PRECISION NOT NULL,
  confidence_percentage DOUBLE PRECISION NOT NULL,
  renewable_availability_mw DOUBLE PRECISION,
  grid_capacity_mw DOUBLE PRECISION NOT NULL,
  recommendation TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS demand_forecast_timestamp_idx ON public.demand_forecast(forecast_timestamp DESC);
CREATE INDEX IF NOT EXISTS demand_forecast_created_idx ON public.demand_forecast(created_at DESC);

-- ============================================================================
-- RENEWABLE INTEGRATION TABLE (Renewable energy sources status)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.renewable_integration (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  solar_capacity_mw DOUBLE PRECISION NOT NULL,
  wind_capacity_mw DOUBLE PRECISION NOT NULL,
  hydro_capacity_mw DOUBLE PRECISION NOT NULL,
  total_renewable_capacity_mw DOUBLE PRECISION NOT NULL,
  current_renewable_generation_mw DOUBLE PRECISION NOT NULL,
  utilization_rate_percentage DOUBLE PRECISION NOT NULL,
  grid_integration_health TEXT CHECK (grid_integration_health IN ('optimal', 'good', 'fair', 'poor')),
  recommendations TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS renewable_integration_timestamp_idx ON public.renewable_integration(timestamp DESC);

-- ============================================================================
-- ENERGY EFFICIENCY METRICS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.energy_efficiency_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  average_power_factor DOUBLE PRECISION NOT NULL,
  peak_load_hours TEXT,
  off_peak_utilization_percentage DOUBLE PRECISION NOT NULL,
  demand_response_capacity_mw DOUBLE PRECISION NOT NULL,
  efficiency_score DOUBLE PRECISION NOT NULL,
  improvement_areas TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS energy_efficiency_timestamp_idx ON public.energy_efficiency_metrics(timestamp DESC);

-- ============================================================================
-- GRID ALERTS TABLE (Enhanced alerts with more details)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.grid_alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  severity TEXT NOT NULL CHECK (severity IN ('info', 'warning', 'critical')),
  type TEXT NOT NULL CHECK (type IN ('demand', 'renewable', 'stability', 'efficiency')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  affected_area TEXT,
  recommended_action TEXT NOT NULL,
  resolved BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS grid_alerts_severity_idx ON public.grid_alerts(severity);
CREATE INDEX IF NOT EXISTS grid_alerts_type_idx ON public.grid_alerts(type);
CREATE INDEX IF NOT EXISTS grid_alerts_created_idx ON public.grid_alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS grid_alerts_resolved_idx ON public.grid_alerts(resolved);

-- ============================================================================
-- AREA ANALYSIS TABLE (Detailed analysis per geographic area)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.area_analysis (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  area_id TEXT NOT NULL UNIQUE,
  area_name TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  radius_km DOUBLE PRECISION NOT NULL,
  device_count INTEGER DEFAULT 0,
  total_capacity_mw DOUBLE PRECISION DEFAULT 0,
  current_demand_mw DOUBLE PRECISION DEFAULT 0,
  utilization_rate_percentage DOUBLE PRECISION DEFAULT 0,
  growth_rate_percentage DOUBLE PRECISION DEFAULT 0,
  renewable_integration_potential_percentage DOUBLE PRECISION DEFAULT 0,
  recommendations TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS area_analysis_area_id_idx ON public.area_analysis(area_id);
CREATE INDEX IF NOT EXISTS area_analysis_coords_idx ON public.area_analysis(latitude, longitude);

-- ============================================================================
-- GRID DECISIONS TABLE (Historical record of grid management decisions)
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.grid_decisions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type TEXT NOT NULL CHECK (type IN ('load_balancing', 'renewable_integration', 'demand_response', 'maintenance')),
  priority TEXT NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  affected_areas TEXT NOT NULL,
  action TEXT NOT NULL,
  expected_impact TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS grid_decisions_type_idx ON public.grid_decisions(type);
CREATE INDEX IF NOT EXISTS grid_decisions_priority_idx ON public.grid_decisions(priority);
CREATE INDEX IF NOT EXISTS grid_decisions_status_idx ON public.grid_decisions(status);
CREATE INDEX IF NOT EXISTS grid_decisions_created_idx ON public.grid_decisions(created_at DESC);

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.grid_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.location_clusters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demand_forecast ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.renewable_integration ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.energy_efficiency_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grid_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.area_analysis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grid_decisions ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- ROW LEVEL SECURITY POLICIES (Allow authenticated users to read grid data)
-- ============================================================================

DROP POLICY IF EXISTS "Authenticated users can view grid metrics" ON public.grid_metrics;
CREATE POLICY "Authenticated users can view grid metrics" ON public.grid_metrics
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view location clusters" ON public.location_clusters;
CREATE POLICY "Authenticated users can view location clusters" ON public.location_clusters
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view demand forecast" ON public.demand_forecast;
CREATE POLICY "Authenticated users can view demand forecast" ON public.demand_forecast
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view renewable integration" ON public.renewable_integration;
CREATE POLICY "Authenticated users can view renewable integration" ON public.renewable_integration
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view efficiency metrics" ON public.energy_efficiency_metrics;
CREATE POLICY "Authenticated users can view efficiency metrics" ON public.energy_efficiency_metrics
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view grid alerts" ON public.grid_alerts;
CREATE POLICY "Authenticated users can view grid alerts" ON public.grid_alerts
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view area analysis" ON public.area_analysis;
CREATE POLICY "Authenticated users can view area analysis" ON public.area_analysis
  FOR SELECT USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Authenticated users can view grid decisions" ON public.grid_decisions;
CREATE POLICY "Authenticated users can view grid decisions" ON public.grid_decisions
  FOR SELECT USING (auth.role() = 'authenticated');

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================

GRANT SELECT, INSERT, UPDATE ON public.grid_metrics TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.location_clusters TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.demand_forecast TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.renewable_integration TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.energy_efficiency_metrics TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.grid_alerts TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.area_analysis TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.grid_decisions TO authenticated;
```

**Expected Result:** All 8 tables created successfully ✅

---

## Query 2: Insert Sample Data

**Copy and paste this entire block:**

```sql
-- Insert Grid Metrics
INSERT INTO public.grid_metrics (
  total_demand_mw, peak_demand_mw, average_demand_mw, demand_trend,
  grid_load_percentage, renewable_percentage, grid_stability
) VALUES (250.5, 350.0, 200.0, 'stable', 50.1, 25.0, 'stable');

-- Insert Location Clusters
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

-- Insert Renewable Integration
INSERT INTO public.renewable_integration (
  solar_capacity_mw, wind_capacity_mw, hydro_capacity_mw,
  total_renewable_capacity_mw, current_renewable_generation_mw,
  utilization_rate_percentage, grid_integration_health, recommendations
) VALUES (100, 80, 120, 300, 180, 60.0, 'good',
  '["Maintain current renewable generation", "Monitor wind patterns"]');

-- Insert Energy Efficiency Metrics
INSERT INTO public.energy_efficiency_metrics (
  average_power_factor, peak_load_hours, off_peak_utilization_percentage,
  demand_response_capacity_mw, efficiency_score, improvement_areas
) VALUES (0.92, '[18, 19, 20]', 25.5, 37.5, 85.0,
  '["Improve power factor to 0.95+", "Spread peak loads"]');

-- Insert Grid Alerts
INSERT INTO public.grid_alerts (
  severity, type, title, message, affected_area, recommended_action, resolved
) VALUES
  ('warning', 'demand', 'High Demand Period', 'Grid demand approaching 75% capacity', 
   'Lusaka Central', 'Monitor demand closely', false),
  ('info', 'renewable', 'Solar Generation Peak', 'Solar generation at optimal levels', 
   'All Areas', 'Maximize solar utilization', false);

-- Insert Area Analysis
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

-- Insert Demand Forecast (24 hours)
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

**Expected Result:** All sample data inserted successfully ✅

---

## Query 3: Verify Deployment

**Copy and paste this to verify:**

```sql
SELECT 
  (SELECT COUNT(*) FROM grid_metrics) as grid_metrics,
  (SELECT COUNT(*) FROM location_clusters) as clusters,
  (SELECT COUNT(*) FROM demand_forecast) as forecasts,
  (SELECT COUNT(*) FROM renewable_integration) as renewable,
  (SELECT COUNT(*) FROM energy_efficiency_metrics) as efficiency,
  (SELECT COUNT(*) FROM grid_alerts) as alerts,
  (SELECT COUNT(*) FROM area_analysis) as areas,
  (SELECT COUNT(*) FROM grid_decisions) as decisions;
```

**Expected Result:**
```
grid_metrics | clusters | forecasts | renewable | efficiency | alerts | areas | decisions
1            | 5        | 24        | 1         | 1          | 2      | 2     | 0
```

---

## Next Steps

1. ✅ Run Query 1 (Create Tables)
2. ✅ Run Query 2 (Insert Data)
3. ✅ Run Query 3 (Verify)
4. ⏭️ Start dashboard: `cd smart-grid-react && npm run dev`
5. ⏭️ Open: http://localhost:5173

---

## Troubleshooting

### Query fails with "already exists"
- Tables already created - that's OK
- Continue to next query

### Query fails with syntax error
- Copy entire block exactly as shown
- Check for missing semicolons
- Verify you're in correct Supabase project

### No data appears in dashboard
- Verify Query 2 ran successfully
- Run Query 3 to check data count
- Check browser console (F12)

---

**Status:** Ready to Deploy ✅
