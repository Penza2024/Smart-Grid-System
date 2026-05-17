# Smart Grid Dashboard - Quick Start (5 Minutes)

## Prerequisites
- Supabase account (https://supabase.com)
- Node.js 16+ installed
- npm or yarn

## Step 1: Set Up Database (2 minutes)

### 1.1 Run Core Tables Migration
1. Open Supabase SQL Editor: https://app.supabase.com/project/[YOUR_PROJECT]/sql/new
2. Copy contents of `sql/remote_migration.sql`
3. Paste into SQL Editor and click "Run"

### 1.2 Run Grid Analytics Tables Migration
1. Create new SQL query
2. Copy contents of `sql/grid_analytics_tables.sql`
3. Paste and click "Run"

### 1.3 Verify Tables Created
Run this query:
```sql
SELECT COUNT(*) as table_count FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN (
  'grid_metrics', 'location_clusters', 'demand_forecast', 
  'renewable_integration', 'energy_efficiency_metrics', 
  'grid_alerts', 'area_analysis', 'grid_decisions'
);
```

Should return: `table_count: 8`

## Step 2: Populate Sample Data (1 minute)

Copy and run this SQL in Supabase SQL Editor:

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
```

## Step 3: Start Dashboard (2 minutes)

```bash
# Navigate to project
cd smart-grid-react

# Install dependencies (if not already done)
npm install

# Start development server
npm run dev
```

Open browser to: **http://localhost:5173**

## What You'll See

### Overview Tab
- Real-time grid metrics (load, demand, stability)
- Active alerts
- 24-hour demand forecast
- Renewable energy status
- Efficiency metrics

### Map Tab
- Interactive map of Lusaka
- Cluster markers showing demand by area
- Click clusters to see device details

### Analytics Tab
- Geographic load distribution
- Cluster cards with metrics
- CSV export option

### Alerts Tab
- All active grid alerts
- Severity levels
- Recommended actions

## Verify It's Working

1. Check browser console (F12) - should have no errors
2. All tabs should load data
3. Map should show 5 clusters
4. Alerts should show 2 items
5. Metrics should display values

## Next Steps

1. **Add More Data:** Insert more records into tables
2. **Real-Time Updates:** Set up Supabase subscriptions
3. **Authentication:** Add user login
4. **Production:** Deploy to Vercel/Netlify

## Troubleshooting

| Issue | Solution |
|-------|----------|
| No data showing | Check tables were created and data inserted |
| Map not displaying | Verify location_clusters table has data |
| Console errors | Check Supabase credentials in .env |
| Slow loading | Check Supabase query performance |

## Key Files

- `smart-grid-react/src/services/gridAnalyticsService.ts` - Fetches data from Supabase
- `smart-grid-react/src/components/GridManagementDashboard.tsx` - Main dashboard
- `sql/grid_analytics_tables.sql` - Database schema
- `.env` - Supabase credentials

## Support

- Full setup guide: `GRID_ANALYTICS_SETUP.md`
- Complete documentation: `GRID_DASHBOARD_COMPLETE.md`
- Technical spec: `TECHNICAL_SPECIFICATION.md`

---

**You're all set! The dashboard is now live and pulling data from Supabase.**
