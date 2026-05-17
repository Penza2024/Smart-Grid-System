# Deploy Utility Analytics Schema - Step by Step

## ⚡ Quick Deployment (2 minutes)

### Step 1: Open Supabase Dashboard

1. Go to: https://app.supabase.com
2. Log in with your credentials
3. Select project: **flfrkvrgfotiygkthqig**

### Step 2: Open SQL Editor

1. In the left sidebar, click **SQL Editor**
2. Click **New Query** button (top right)
3. You should see a blank SQL editor

### Step 3: Copy Schema SQL

The complete schema is ready to deploy. Here's what to do:

**Option A: Copy from File**
1. Open file: `sql/utility_analytics_schema_remote.sql`
2. Select all (Cmd+A or Ctrl+A)
3. Copy (Cmd+C or Ctrl+C)

**Option B: Copy Below**
Copy the entire SQL script below:

```sql
-- Utility Analytics Schema - Remote Supabase Version
-- Copy and paste this entire script into Supabase SQL Editor
-- Tables for utility-level insights and decision-making

-- ============================================================================
-- CUSTOMER SEGMENTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.customer_segments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  segment_name TEXT NOT NULL UNIQUE,
  description TEXT,
  avg_daily_consumption_kwh DOUBLE PRECISION,
  peak_hour_usage TEXT,
  typical_profile TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS customer_segments_name_idx ON public.customer_segments(segment_name);

-- ============================================================================
-- CUSTOMER CLASSIFICATION TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.customer_classification (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  segment_id UUID NOT NULL REFERENCES public.customer_segments(id),
  classification_date DATE NOT NULL,
  confidence_score DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, classification_date)
);

CREATE INDEX IF NOT EXISTS customer_class_user_idx ON public.customer_classification(user_id);
CREATE INDEX IF NOT EXISTS customer_class_segment_idx ON public.customer_classification(segment_id);
CREATE INDEX IF NOT EXISTS customer_class_date_idx ON public.customer_classification(classification_date DESC);

-- ============================================================================
-- DEMAND FORECAST TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.demand_forecast (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  forecast_date DATE NOT NULL,
  forecast_hour INTEGER NOT NULL,
  predicted_demand_mw DOUBLE PRECISION NOT NULL,
  confidence_interval_low DOUBLE PRECISION,
  confidence_interval_high DOUBLE PRECISION,
  actual_demand_mw DOUBLE PRECISION,
  forecast_accuracy DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(forecast_date, forecast_hour)
);

CREATE INDEX IF NOT EXISTS demand_forecast_date_idx ON public.demand_forecast(forecast_date DESC);
CREATE INDEX IF NOT EXISTS demand_forecast_hour_idx ON public.demand_forecast(forecast_hour);

-- ============================================================================
-- GRID HEALTH METRICS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.grid_health_metrics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  measurement_date DATE NOT NULL,
  measurement_hour INTEGER NOT NULL,
  frequency_hz DOUBLE PRECISION,
  voltage_stability_score DOUBLE PRECISION,
  power_factor_avg DOUBLE PRECISION,
  line_loss_percentage DOUBLE PRECISION,
  equipment_stress_level TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(measurement_date, measurement_hour)
);

CREATE INDEX IF NOT EXISTS grid_health_date_idx ON public.grid_health_metrics(measurement_date DESC);

-- ============================================================================
-- ANOMALY DETECTION LOG TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.anomaly_detection_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id UUID NOT NULL REFERENCES public.devices(id) ON DELETE CASCADE,
  anomaly_type TEXT NOT NULL,
  severity TEXT DEFAULT 'warning',
  description TEXT,
  confidence_score DOUBLE PRECISION,
  detected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  investigated BOOLEAN DEFAULT FALSE,
  investigation_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS anomaly_device_idx ON public.anomaly_detection_log(device_id);
CREATE INDEX IF NOT EXISTS anomaly_type_idx ON public.anomaly_detection_log(anomaly_type);
CREATE INDEX IF NOT EXISTS anomaly_detected_idx ON public.anomaly_detection_log(detected_at DESC);

-- ============================================================================
-- PEAK DEMAND EVENTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.peak_demand_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_date DATE NOT NULL,
  event_hour INTEGER NOT NULL,
  peak_demand_mw DOUBLE PRECISION NOT NULL,
  contributing_factors TEXT[],
  response_actions TEXT[],
  cost_impact_zmw DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(event_date, event_hour)
);

CREATE INDEX IF NOT EXISTS peak_events_date_idx ON public.peak_demand_events(event_date DESC);

-- ============================================================================
-- RENEWABLE INTEGRATION TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.renewable_integration (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  measurement_date DATE NOT NULL,
  measurement_hour INTEGER NOT NULL,
  solar_generation_mw DOUBLE PRECISION,
  wind_generation_mw DOUBLE PRECISION,
  hydro_generation_mw DOUBLE PRECISION,
  total_renewable_mw DOUBLE PRECISION,
  renewable_percentage DOUBLE PRECISION,
  grid_demand_mw DOUBLE PRECISION,
  battery_charge_level_mwh DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(measurement_date, measurement_hour)
);

CREATE INDEX IF NOT EXISTS renewable_date_idx ON public.renewable_integration(measurement_date DESC);

-- ============================================================================
-- PRICING STRATEGY TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.pricing_strategy (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  strategy_name TEXT NOT NULL,
  description TEXT,
  base_rate_zmw DOUBLE PRECISION NOT NULL,
  peak_multiplier DOUBLE PRECISION,
  off_peak_discount DOUBLE PRECISION,
  peak_hours TEXT,
  off_peak_hours TEXT,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS pricing_strategy_active_idx ON public.pricing_strategy(active);

-- ============================================================================
-- DEMAND RESPONSE PROGRAM TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.demand_response_program (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  program_name TEXT NOT NULL,
  description TEXT,
  target_reduction_mw DOUBLE PRECISION,
  incentive_per_kwh_zmw DOUBLE PRECISION,
  enrolled_customers INTEGER,
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS dr_program_active_idx ON public.demand_response_program(active);

-- ============================================================================
-- CUSTOMER ENROLLMENT TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.customer_enrollment (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  program_id UUID NOT NULL REFERENCES public.demand_response_program(id),
  enrolled_date DATE NOT NULL,
  participation_rate DOUBLE PRECISION,
  total_incentives_earned_zmw DOUBLE PRECISION,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, program_id)
);

CREATE INDEX IF NOT EXISTS enrollment_user_idx ON public.customer_enrollment(user_id);
CREATE INDEX IF NOT EXISTS enrollment_program_idx ON public.customer_enrollment(program_id);

-- ============================================================================
-- GRID CAPACITY PLANNING TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.grid_capacity_planning (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  region_name TEXT NOT NULL,
  current_capacity_mw DOUBLE PRECISION NOT NULL,
  peak_demand_mw DOUBLE PRECISION NOT NULL,
  utilization_percentage DOUBLE PRECISION,
  projected_growth_percentage DOUBLE PRECISION,
  recommended_investment_zmw DOUBLE PRECISION,
  priority_level TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS capacity_region_idx ON public.grid_capacity_planning(region_name);

-- ============================================================================
-- VIEWS FOR UTILITY ANALYTICS
-- ============================================================================

-- Customer consumption summary
CREATE OR REPLACE VIEW public.customer_consumption_summary AS
SELECT
  u.id as user_id,
  u.email,
  COUNT(DISTINCT d.id) as device_count,
  SUM(da.total_kwh) as total_consumption_kwh,
  AVG(da.avg_power) as avg_power_w,
  MAX(da.peak_power) as peak_power_w,
  MAX(da.date) as last_reading_date,
  SUM(da.cost_estimated) as estimated_cost_zmw
FROM public.users u
LEFT JOIN public.devices d ON u.id = d.user_id
LEFT JOIN public.daily_aggregates da ON d.id = da.device_id
GROUP BY u.id, u.email;

-- Peak demand analysis
CREATE OR REPLACE VIEW public.peak_demand_analysis AS
SELECT
  DATE(r.timestamp) as demand_date,
  EXTRACT(HOUR FROM r.timestamp) as demand_hour,
  SUM(r.power_w) / 1000000 as total_demand_mw,
  AVG(r.power_w) as avg_power_w,
  MAX(r.power_w) as peak_power_w,
  COUNT(DISTINCT r.device_id) as active_devices
FROM public.raw_readings r
GROUP BY DATE(r.timestamp), EXTRACT(HOUR FROM r.timestamp)
ORDER BY demand_date DESC, demand_hour DESC;

-- Grid efficiency metrics
CREATE OR REPLACE VIEW public.grid_efficiency_view AS
SELECT
  DATE(r.timestamp) as measurement_date,
  EXTRACT(HOUR FROM r.timestamp) as measurement_hour,
  AVG(r.power_factor) as avg_power_factor,
  AVG(r.frequency) as avg_frequency,
  COUNT(DISTINCT r.device_id) as connected_devices,
  SUM(r.energy_kwh) as total_energy_kwh
FROM public.raw_readings r
GROUP BY DATE(r.timestamp), EXTRACT(HOUR FROM r.timestamp);

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

ALTER TABLE public.customer_segments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_classification ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demand_forecast ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grid_health_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anomaly_detection_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.peak_demand_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.renewable_integration ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_strategy ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demand_response_program ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_enrollment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grid_capacity_planning ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to see customer segments
CREATE POLICY customer_segments_read ON public.customer_segments
  FOR SELECT USING (TRUE);

-- Users can only see their own classification
CREATE POLICY customer_classification_own ON public.customer_classification
  FOR SELECT USING (user_id = auth.uid());

-- Allow authenticated users to see demand forecasts
CREATE POLICY demand_forecast_read ON public.demand_forecast
  FOR SELECT USING (TRUE);

-- Allow authenticated users to see grid health
CREATE POLICY grid_health_read ON public.grid_health_metrics
  FOR SELECT USING (TRUE);

-- Users can see anomalies from their devices
CREATE POLICY anomaly_own_devices ON public.anomaly_detection_log
  FOR SELECT USING (
    device_id IN (
      SELECT id FROM public.devices WHERE user_id = auth.uid()
    )
  );

-- Allow authenticated users to see peak demand events
CREATE POLICY peak_events_read ON public.peak_demand_events
  FOR SELECT USING (TRUE);

-- Allow authenticated users to see renewable integration
CREATE POLICY renewable_read ON public.renewable_integration
  FOR SELECT USING (TRUE);

-- Allow authenticated users to see pricing strategies
CREATE POLICY pricing_strategy_read ON public.pricing_strategy
  FOR SELECT USING (TRUE);

-- Allow authenticated users to see DR programs
CREATE POLICY dr_program_read ON public.demand_response_program
  FOR SELECT USING (TRUE);

-- Users can only see their own enrollments
CREATE POLICY enrollment_own ON public.customer_enrollment
  FOR SELECT USING (user_id = auth.uid());

-- Allow authenticated users to see capacity planning
CREATE POLICY capacity_planning_read ON public.grid_capacity_planning
  FOR SELECT USING (TRUE);
```

### Step 4: Paste into SQL Editor

1. In the SQL Editor, paste the schema SQL
2. You should see the entire script in the editor

### Step 5: Execute the Query

1. Click the **Run** button (or press Cmd+Enter / Ctrl+Enter)
2. Wait for the query to execute
3. You should see a "Success" message at the bottom

### Step 6: Verify Tables Created

1. In the left sidebar, click **Database**
2. Click **Tables**
3. You should see these new tables:
   - ✅ customer_segments
   - ✅ customer_classification
   - ✅ demand_forecast
   - ✅ grid_health_metrics
   - ✅ anomaly_detection_log
   - ✅ peak_demand_events
   - ✅ renewable_integration
   - ✅ pricing_strategy
   - ✅ demand_response_program
   - ✅ customer_enrollment
   - ✅ grid_capacity_planning

---

## Next: Seed Initial Data

After schema deployment, proceed to seed initial data:

See: `DEPLOY_UTILITY_ANALYTICS_NOW.md` (Step 3)

---

## Troubleshooting

### Error: "relation does not exist"

This means the table creation failed. Check:
1. Are you in the correct project?
2. Is the SQL syntax correct?
3. Try running the schema again

### Error: "permission denied"

This means you don't have the right permissions. Check:
1. Are you logged in as the project owner?
2. Do you have admin access?

### Error: "duplicate key value"

This means the table already exists. This is fine - the schema uses `IF NOT EXISTS` so it won't recreate existing tables.

---

## Success Indicators

✅ Query executed without errors
✅ All 11 tables appear in Database → Tables
✅ Each table has the correct columns
✅ Indexes are created
✅ Row-level security is enabled

---

**Time to Complete**: ~2 minutes

**Next Step**: Seed initial data (1 minute)

**Total Time to Full Deployment**: ~5 minutes
