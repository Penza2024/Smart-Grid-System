# Utility Analytics - Quick Start Guide

## 5-Minute Setup

### Step 1: Apply Database Schema

```bash
# Using Supabase CLI
supabase db push

# Or manually via SQL editor in Supabase dashboard:
# Copy contents of sql/utility_analytics_schema.sql
# Paste into SQL editor and execute
```

### Step 2: Seed Initial Data

```sql
-- Run in Supabase SQL editor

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

### Step 3: Generate Sample Data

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
WHERE RANDOM() < 0.3; -- Only 30% of hours have peak events

-- Generate sample anomalies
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

### Step 4: Update App Router

```typescript
// smart-grid-react/src/App.tsx
import { UtilityDashboard } from './components/UtilityDashboard';

export function App() {
  return (
    <Routes>
      <Route path="/grid" element={<GridManagementDashboard />} />
      <Route path="/utility" element={<UtilityDashboard />} />
      {/* ... other routes */}
    </Routes>
  );
}
```

### Step 5: Update Navigation

```typescript
// smart-grid-react/src/components/Navigation.tsx
export function Navigation() {
  return (
    <nav className="navigation">
      <Link to="/grid">Grid Dashboard</Link>
      <Link to="/utility">Utility Analytics</Link>
    </nav>
  );
}
```

### Step 6: Install Dependencies

```bash
cd smart-grid-react
npm install recharts
npm run dev
```

### Step 7: Access Dashboard

Navigate to: `http://localhost:5173/utility`

---

## Dashboard Tabs Overview

### 📊 Overview Tab
- **Grid Health Score** - Overall grid stability (0-100)
- **Forecast Accuracy** - Demand prediction accuracy (%)
- **Renewable %** - Percentage of renewable generation
- **Capacity Utilization** - Grid capacity usage (%)
- **Unresolved Anomalies** - Count of issues needing investigation
- **Peak Events** - Recent peak demand events
- **Top 10 Consumers** - Highest consumption customers

### 📈 Demand Tab
- **7-Day Forecast** - Predicted demand with confidence intervals
- **Peak Events** - Historical peak demand events with factors and costs

### 🏥 Health Tab
- **Grid Metrics** - Power factor and frequency trends
- **Equipment Stress** - Real-time stress levels by time period

### ⚠️ Anomalies Tab
- **Anomaly Trends** - Types and frequency of detected issues
- **Unresolved List** - Detailed anomaly cards with severity

### 🌱 Renewable Tab
- **Generation Mix** - Solar, wind, hydro generation over time
- **Renewable Percentage** - Trend of renewable penetration

### 💰 Pricing Tab
- **Pricing Strategies** - Active pricing models and rates
- **DR Programs** - Demand response programs and incentives

### 🏗️ Capacity Tab
- **Regional Planning** - Capacity utilization and investment needs by region

---

## Key Metrics Explained

| Metric | Range | Interpretation |
|--------|-------|-----------------|
| Grid Health Score | 0-100 | Higher is better. <70 = degraded |
| Forecast Accuracy | 0-100% | Higher is better. >80% = good |
| Renewable % | 0-100% | Higher is better. >30% = significant |
| Capacity Utilization | 0-100% | <70% = safe, 70-85% = caution, >85% = critical |
| Power Factor | 0.8-1.0 | Higher is better. <0.85 = poor |
| Line Loss % | 0-10% | Lower is better. >5% = investigate |

---

## Common Tasks

### Task 1: Identify Peak Hours
```typescript
const peakEvents = await utilityAnalyticsService.getPeakDemandEvents(30);
const peakHours = peakEvents.reduce((acc, e) => {
  acc[e.event_hour] = (acc[e.event_hour] || 0) + 1;
  return acc;
}, {} as Record<number, number>);
console.log('Peak hours:', peakHours);
```

### Task 2: Check Grid Health
```typescript
const score = await utilityAnalyticsService.getGridHealthScore();
console.log(`Grid health: ${score.toFixed(1)}/100`);
```

### Task 3: Monitor Anomalies
```typescript
const anomalies = await utilityAnalyticsService.getUnresolvedAnomalies();
console.log(`Unresolved issues: ${anomalies.length}`);
anomalies.forEach(a => console.log(`- ${a.anomaly_type}: ${a.description}`));
```

### Task 4: Check Renewable Generation
```typescript
const renewable = await utilityAnalyticsService.getRenewableIntegration(1);
const latest = renewable[0];
console.log(`Current renewable: ${latest.renewable_percentage.toFixed(1)}%`);
```

### Task 5: Get Top Consumers
```typescript
const topConsumers = await utilityAnalyticsService.getTopConsumers(10);
topConsumers.forEach((c, i) => {
  console.log(`${i+1}. ${c.email}: ${c.total_consumption_kwh.toFixed(0)} kWh`);
});
```

---

## Troubleshooting

### Dashboard shows "Loading..." forever
- Check browser console for errors
- Verify API URL in `.env.local`
- Ensure database has data
- Check network tab for failed requests

### No data in charts
- Verify sample data was inserted
- Check RLS policies allow SELECT
- Ensure user is authenticated
- Try refreshing page

### Charts look empty
- Verify data format matches schema
- Check Recharts is installed
- Ensure data array is not empty
- Check browser console for errors

### Slow performance
- Reduce date range in queries
- Add database indexes
- Implement pagination
- Cache frequently accessed data

---

## Next Steps

1. **Connect real data** - Replace sample data with actual sensor readings
2. **Implement forecasting** - Add ML models for demand prediction
3. **Set up alerts** - Configure email/SMS notifications
4. **Create reports** - Generate daily/weekly/monthly summaries
5. **Mobile app** - Build companion mobile dashboard
6. **API integration** - Connect to external systems (billing, SCADA)
7. **Advanced analytics** - Add machine learning for anomaly detection
8. **Automation** - Implement automatic response actions

---

## Support

For issues or questions:
1. Check the full implementation guide: `UTILITY_ANALYTICS_IMPLEMENTATION.md`
2. Review database schema: `sql/utility_analytics_schema.sql`
3. Check service code: `smart-grid-react/src/services/utilityAnalyticsService.ts`
4. Review component code: `smart-grid-react/src/components/UtilityDashboard.tsx`

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    Utility Dashboard                         │
│  (UtilityDashboard.tsx - 7 tabs with charts & analytics)    │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│              Utility Analytics Service                       │
│  (utilityAnalyticsService.ts - Data fetching & processing)  │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│                  Supabase API                                │
│  (PostgREST - REST endpoints for all tables)                │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│              PostgreSQL Database                             │
│  (11 new tables + views for utility analytics)              │
│                                                              │
│  • customer_segments                                         │
│  • customer_classification                                   │
│  • demand_forecast                                           │
│  • grid_health_metrics                                       │
│  • anomaly_detection_log                                     │
│  • peak_demand_events                                        │
│  • renewable_integration                                     │
│  • pricing_strategy                                          │
│  • demand_response_program                                   │
│  • customer_enrollment                                       │
│  • grid_capacity_planning                                    │
└─────────────────────────────────────────────────────────────┘
```

---

## File Structure

```
smart-grid-react/
├── src/
│   ├── components/
│   │   └── UtilityDashboard.tsx          (Main dashboard component)
│   ├── services/
│   │   └── utilityAnalyticsService.ts    (Data service)
│   └── styles/
│       └── utility-dashboard.css         (Styling)
│
sql/
├── complete_schema.sql                   (Existing schema)
└── utility_analytics_schema.sql          (New utility tables)

Documentation/
├── UTILITY_ANALYTICS_IMPLEMENTATION.md   (Full guide)
└── UTILITY_ANALYTICS_QUICK_START.md      (This file)
```

---

**You're all set! Start exploring utility analytics now.** 🚀
