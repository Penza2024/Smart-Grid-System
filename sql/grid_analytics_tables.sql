-- Smart Grid Analytics Tables
-- Additional tables for grid-level metrics, forecasts, and renewable integration
-- Run this in your Supabase SQL Editor after remote_migration.sql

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
  peak_load_hours TEXT, -- JSON array of hours
  off_peak_utilization_percentage DOUBLE PRECISION NOT NULL,
  demand_response_capacity_mw DOUBLE PRECISION NOT NULL,
  efficiency_score DOUBLE PRECISION NOT NULL,
  improvement_areas TEXT, -- JSON array of strings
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
  recommendations TEXT, -- JSON array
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
  affected_areas TEXT NOT NULL, -- JSON array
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

-- GRID METRICS - All authenticated users can read
DROP POLICY IF EXISTS "Authenticated users can view grid metrics" ON public.grid_metrics;
CREATE POLICY "Authenticated users can view grid metrics" ON public.grid_metrics
  FOR SELECT USING (auth.role() = 'authenticated');

-- LOCATION CLUSTERS - All authenticated users can read
DROP POLICY IF EXISTS "Authenticated users can view location clusters" ON public.location_clusters;
CREATE POLICY "Authenticated users can view location clusters" ON public.location_clusters
  FOR SELECT USING (auth.role() = 'authenticated');

-- DEMAND FORECAST - All authenticated users can read
DROP POLICY IF EXISTS "Authenticated users can view demand forecast" ON public.demand_forecast;
CREATE POLICY "Authenticated users can view demand forecast" ON public.demand_forecast
  FOR SELECT USING (auth.role() = 'authenticated');

-- RENEWABLE INTEGRATION - All authenticated users can read
DROP POLICY IF EXISTS "Authenticated users can view renewable integration" ON public.renewable_integration;
CREATE POLICY "Authenticated users can view renewable integration" ON public.renewable_integration
  FOR SELECT USING (auth.role() = 'authenticated');

-- ENERGY EFFICIENCY METRICS - All authenticated users can read
DROP POLICY IF EXISTS "Authenticated users can view efficiency metrics" ON public.energy_efficiency_metrics;
CREATE POLICY "Authenticated users can view efficiency metrics" ON public.energy_efficiency_metrics
  FOR SELECT USING (auth.role() = 'authenticated');

-- GRID ALERTS - All authenticated users can read
DROP POLICY IF EXISTS "Authenticated users can view grid alerts" ON public.grid_alerts;
CREATE POLICY "Authenticated users can view grid alerts" ON public.grid_alerts
  FOR SELECT USING (auth.role() = 'authenticated');

-- AREA ANALYSIS - All authenticated users can read
DROP POLICY IF EXISTS "Authenticated users can view area analysis" ON public.area_analysis;
CREATE POLICY "Authenticated users can view area analysis" ON public.area_analysis
  FOR SELECT USING (auth.role() = 'authenticated');

-- GRID DECISIONS - All authenticated users can read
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

-- ============================================================================
-- VERIFICATION
-- ============================================================================

SELECT 
  tablename,
  (SELECT count(*) FROM information_schema.table_constraints WHERE table_name = tablename AND constraint_type = 'PRIMARY KEY') as has_pk
FROM pg_tables 
WHERE schemaname = 'public' AND tablename IN (
  'grid_metrics', 'location_clusters', 'demand_forecast', 'renewable_integration',
  'energy_efficiency_metrics', 'grid_alerts', 'area_analysis', 'grid_decisions'
)
ORDER BY tablename;
