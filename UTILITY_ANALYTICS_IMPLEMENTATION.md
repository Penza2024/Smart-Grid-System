# Utility Analytics Implementation Guide

## Overview

This guide covers the complete implementation of utility-level analytics features for decision-making. The system provides insights across 7 key areas:

1. **Customer Segmentation** - Classify customers by consumption patterns
2. **Demand Forecasting** - Predict grid demand with confidence intervals
3. **Grid Health Monitoring** - Track frequency, voltage, power factor, line losses
4. **Anomaly Detection** - Identify equipment failures, theft, unusual patterns
5. **Peak Demand Management** - Analyze and respond to peak events
6. **Renewable Integration** - Monitor solar, wind, hydro generation
7. **Pricing & Demand Response** - Dynamic pricing and customer incentive programs
8. **Capacity Planning** - Infrastructure investment recommendations

---

## Phase 1: Database Setup

### 1.1 Apply Schema Migration

```bash
# Connect to your Supabase instance and run:
psql -h <host> -U postgres -d postgres -f sql/utility_analytics_schema.sql
```

This creates:
- **customer_segments** - Predefined consumption profiles
- **customer_classification** - Maps customers to segments
- **demand_forecast** - Hourly demand predictions
- **grid_health_metrics** - Frequency, voltage, power factor data
- **anomaly_detection_log** - Detected issues and investigations
- **peak_demand_events** - Peak events with contributing factors
- **renewable_integration** - Solar, wind, hydro generation data
- **pricing_strategy** - Time-of-use and dynamic pricing rules
- **demand_response_program** - Customer incentive programs
- **customer_enrollment** - Program participation tracking
- **grid_capacity_planning** - Regional capacity and investment needs

### 1.2 Seed Initial Data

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
```

---

## Phase 2: Backend Integration

### 2.1 API Endpoints Required

Your backend needs to expose these endpoints (via Supabase PostgREST or custom API):

```
GET  /customer_segments
GET  /customer_classification
GET  /demand_forecast
GET  /grid_health_metrics
GET  /anomaly_detection_log
GET  /peak_demand_events
GET  /renewable_integration
GET  /pricing_strategy
GET  /demand_response_program
GET  /customer_enrollment
GET  /grid_capacity_planning

POST /pricing_strategy
POST /customer_enrollment
```

### 2.2 Data Population Strategy

You need to populate these tables with real or simulated data:

#### Option A: Real Data Integration
```typescript
// In your data ingestion pipeline, calculate and insert:

// 1. Classify customers based on consumption patterns
async function classifyCustomers() {
  const customers = await getCustomers();
  for (const customer of customers) {
    const consumption = await getCustomerConsumption(customer.id, 30);
    const segment = determineSegment(consumption);
    await insertClassification(customer.id, segment);
  }
}

// 2. Generate demand forecasts
async function generateDemandForecasts() {
  const historicalData = await getHistoricalDemand(90);
  const forecast = predictDemand(historicalData, 7); // 7-day forecast
  await insertForecasts(forecast);
}

// 3. Calculate grid health metrics
async function calculateGridHealth() {
  const readings = await getRawReadings(1); // Last hour
  const metrics = {
    frequency_hz: calculateFrequency(readings),
    voltage_stability_score: calculateVoltageStability(readings),
    power_factor_avg: calculatePowerFactor(readings),
    line_loss_percentage: calculateLineLosses(readings),
    equipment_stress_level: determineStressLevel(readings),
  };
  await insertGridHealth(metrics);
}

// 4. Detect anomalies
async function detectAnomalies() {
  const readings = await getRawReadings(24); // Last 24 hours
  const anomalies = findAnomalies(readings);
  for (const anomaly of anomalies) {
    await insertAnomaly(anomaly);
  }
}
```

#### Option B: Simulated Data (for testing)
```sql
-- Generate sample demand forecasts
INSERT INTO public.demand_forecast (forecast_date, forecast_hour, predicted_demand_mw, confidence_interval_low, confidence_interval_high)
SELECT
  CURRENT_DATE + (i || ' days')::interval,
  h,
  100 + (RANDOM() * 50),
  95 + (RANDOM() * 40),
  105 + (RANDOM() * 60)
FROM generate_series(0, 6) i
CROSS JOIN generate_series(0, 23) h;

-- Generate sample grid health metrics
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
```

---

## Phase 3: Frontend Integration

### 3.1 Add Utility Dashboard to App

Update your main app router:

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

### 3.2 Update Navigation

```typescript
// smart-grid-react/src/components/Navigation.tsx
export function Navigation() {
  return (
    <nav>
      <Link to="/grid">Grid Dashboard</Link>
      <Link to="/utility">Utility Analytics</Link>
    </nav>
  );
}
```

### 3.3 Install Required Dependencies

```bash
cd smart-grid-react
npm install recharts
```

---

## Phase 4: Data Calculation Functions

### 4.1 Customer Segmentation Algorithm

```typescript
function determineSegment(consumption: ConsumptionData): string {
  const avgDaily = consumption.totalKwh / consumption.days;
  const peakHour = findPeakHour(consumption.hourlyData);
  
  if (avgDaily < 20 && peakHour >= 18 && peakHour <= 22) {
    return 'Residential';
  } else if (avgDaily < 100 && peakHour >= 9 && peakHour <= 17) {
    return 'Commercial';
  } else if (avgDaily >= 100) {
    return 'Industrial';
  } else if (avgDaily < 50 && peakHour >= 6 && peakHour <= 12) {
    return 'Agricultural';
  }
  return 'Residential'; // Default
}
```

### 4.2 Demand Forecasting (Simple Moving Average)

```typescript
function predictDemand(historicalData: number[], days: number): DemandForecast[] {
  const forecasts: DemandForecast[] = [];
  const avgDemand = historicalData.reduce((a, b) => a + b) / historicalData.length;
  const stdDev = calculateStdDev(historicalData);
  
  for (let d = 0; d < days; d++) {
    for (let h = 0; h < 24; h++) {
      const predicted = avgDemand + (Math.sin(h / 24 * Math.PI * 2) * 20);
      forecasts.push({
        forecast_date: addDays(new Date(), d),
        forecast_hour: h,
        predicted_demand_mw: predicted,
        confidence_interval_low: predicted - (stdDev * 1.96),
        confidence_interval_high: predicted + (stdDev * 1.96),
      });
    }
  }
  return forecasts;
}
```

### 4.3 Anomaly Detection

```typescript
function findAnomalies(readings: EnergyReading[]): AnomalyDetection[] {
  const anomalies: AnomalyDetection[] = [];
  const avgPower = readings.reduce((sum, r) => sum + r.power_w, 0) / readings.length;
  const stdDev = calculateStdDev(readings.map(r => r.power_w));
  
  readings.forEach(reading => {
    // Detect sudden spikes
    if (Math.abs(reading.power_w - avgPower) > stdDev * 3) {
      anomalies.push({
        device_id: reading.device_id,
        anomaly_type: 'POWER_SPIKE',
        severity: 'WARNING',
        description: `Unusual power consumption: ${reading.power_w}W (avg: ${avgPower}W)`,
        confidence_score: 0.85,
      });
    }
    
    // Detect low power factor
    if (reading.power_factor < 0.85) {
      anomalies.push({
        device_id: reading.device_id,
        anomaly_type: 'LOW_POWER_FACTOR',
        severity: 'INFO',
        description: `Power factor below threshold: ${reading.power_factor}`,
        confidence_score: 0.9,
      });
    }
    
    // Detect frequency deviation
    if (Math.abs(reading.frequency - 50) > 0.5) {
      anomalies.push({
        device_id: reading.device_id,
        anomaly_type: 'FREQUENCY_DEVIATION',
        severity: 'CRITICAL',
        description: `Grid frequency abnormal: ${reading.frequency}Hz`,
        confidence_score: 0.95,
      });
    }
  });
  
  return anomalies;
}
```

---

## Phase 5: Decision Support Features

### 5.1 Peak Demand Response

```typescript
async function respondToPeakDemand(peakDemand: number, capacity: number) {
  const utilizationRate = (peakDemand / capacity) * 100;
  
  if (utilizationRate > 95) {
    // Critical: Activate emergency measures
    return {
      severity: 'CRITICAL',
      actions: [
        'Activate demand response programs',
        'Notify large consumers',
        'Prepare backup generation',
      ],
      estimatedCost: calculateEmergencyCost(),
    };
  } else if (utilizationRate > 85) {
    // High: Implement load shifting
    return {
      severity: 'HIGH',
      actions: [
        'Incentivize off-peak consumption',
        'Shift flexible loads',
        'Monitor renewable generation',
      ],
      estimatedCost: calculateLoadShiftingCost(),
    };
  }
}
```

### 5.2 Dynamic Pricing Recommendation

```typescript
function recommendPricing(demand: number, capacity: number, renewablePercentage: number) {
  const utilizationRate = (demand / capacity) * 100;
  
  let multiplier = 1.0;
  if (utilizationRate > 90) multiplier = 1.8;
  else if (utilizationRate > 80) multiplier = 1.5;
  else if (utilizationRate > 70) multiplier = 1.2;
  else if (renewablePercentage > 50) multiplier = 0.7; // Discount when renewable high
  
  return {
    recommended_multiplier: multiplier,
    rationale: `Utilization: ${utilizationRate.toFixed(1)}%, Renewable: ${renewablePercentage.toFixed(1)}%`,
  };
}
```

### 5.3 Capacity Planning Recommendation

```typescript
function recommendCapacityInvestment(regions: GridCapacityPlanning[]) {
  return regions
    .filter(r => r.utilization_percentage > 80)
    .map(r => ({
      region: r.region_name,
      priority: r.utilization_percentage > 95 ? 'CRITICAL' : 'HIGH',
      investment_needed: r.recommended_investment_zmw,
      payback_period_years: calculatePayback(r),
      expected_roi: calculateROI(r),
    }))
    .sort((a, b) => b.investment_needed - a.investment_needed);
}
```

---

## Phase 6: Reporting & Exports

### 6.1 Generate Utility Reports

```typescript
async function generateUtilityReport(startDate: Date, endDate: Date) {
  const report = {
    period: { startDate, endDate },
    
    // Demand metrics
    demand: {
      average_mw: await calculateAvgDemand(startDate, endDate),
      peak_mw: await calculatePeakDemand(startDate, endDate),
      min_mw: await calculateMinDemand(startDate, endDate),
      forecast_accuracy: await calculateForecastAccuracy(startDate, endDate),
    },
    
    // Grid health
    health: {
      avg_frequency: await calculateAvgFrequency(startDate, endDate),
      avg_power_factor: await calculateAvgPowerFactor(startDate, endDate),
      total_line_losses: await calculateTotalLineLosses(startDate, endDate),
      equipment_stress_events: await countStressEvents(startDate, endDate),
    },
    
    // Renewable integration
    renewable: {
      total_renewable_mwh: await calculateRenewableGeneration(startDate, endDate),
      renewable_percentage: await calculateRenewablePercentage(startDate, endDate),
      solar_mwh: await calculateSolarGeneration(startDate, endDate),
      wind_mwh: await calculateWindGeneration(startDate, endDate),
      hydro_mwh: await calculateHydroGeneration(startDate, endDate),
    },
    
    // Customer insights
    customers: {
      total_customers: await countCustomers(),
      segment_distribution: await getSegmentDistribution(),
      top_consumers: await getTopConsumers(10),
      dr_program_participation: await calculateDRParticipation(),
    },
    
    // Financial impact
    financial: {
      revenue_zmw: await calculateRevenue(startDate, endDate),
      peak_demand_cost_zmw: await calculatePeakDemandCost(startDate, endDate),
      renewable_savings_zmw: await calculateRenewableSavings(startDate, endDate),
      dr_incentives_paid_zmw: await calculateDRIncentives(startDate, endDate),
    },
  };
  
  return report;
}
```

---

## Phase 7: Monitoring & Alerts

### 7.1 Set Up Alert Rules

```typescript
const alertRules = [
  {
    name: 'High Grid Utilization',
    condition: (metrics) => metrics.capacityUtilization > 90,
    severity: 'CRITICAL',
    action: 'Notify operations team',
  },
  {
    name: 'Low Forecast Accuracy',
    condition: (metrics) => metrics.forecastAccuracy < 70,
    severity: 'WARNING',
    action: 'Review forecast model',
  },
  {
    name: 'High Anomaly Rate',
    condition: (metrics) => metrics.unresolvedAnomalies > 50,
    severity: 'WARNING',
    action: 'Investigate anomalies',
  },
  {
    name: 'Low Renewable Generation',
    condition: (metrics) => metrics.renewablePercentage < 20,
    severity: 'INFO',
    action: 'Prepare backup generation',
  },
];
```

---

## Usage Examples

### Example 1: Identify Peak Demand Patterns

```typescript
const peakEvents = await utilityAnalyticsService.getPeakDemandEvents(30);
const patterns = peakEvents
  .reduce((acc, event) => {
    const hour = event.event_hour;
    acc[hour] = (acc[hour] || 0) + 1;
    return acc;
  }, {} as Record<number, number>);

console.log('Peak hours:', Object.entries(patterns)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 5)
  .map(([hour, count]) => `${hour}:00 (${count} events)`));
```

### Example 2: Analyze Customer Segments

```typescript
const distribution = await utilityAnalyticsService.getCustomerSegmentDistribution();
distribution.forEach(seg => {
  console.log(`${seg.segment}: ${seg.count} customers (${seg.percentage.toFixed(1)}%)`);
});
```

### Example 3: Monitor Grid Health

```typescript
const gridScore = await utilityAnalyticsService.getGridHealthScore();
if (gridScore < 70) {
  console.warn('Grid health degraded. Investigating...');
  const metrics = await utilityAnalyticsService.getGridHealthMetrics(1);
  console.log('Recent metrics:', metrics);
}
```

### Example 4: Renewable Integration Planning

```typescript
const renewable = await utilityAnalyticsService.getRenewableIntegration(7);
const avgRenewable = renewable.reduce((sum, r) => sum + r.renewable_percentage, 0) / renewable.length;
console.log(`Average renewable percentage: ${avgRenewable.toFixed(1)}%`);

if (avgRenewable < 30) {
  console.log('Consider expanding renewable capacity');
}
```

---

## Testing Checklist

- [ ] Database schema applied successfully
- [ ] Sample data inserted
- [ ] API endpoints responding
- [ ] Utility dashboard loads without errors
- [ ] All tabs functional
- [ ] Charts rendering correctly
- [ ] Data updates on refresh
- [ ] Responsive design works on mobile
- [ ] Performance acceptable (< 3s load time)
- [ ] Alerts triggering correctly

---

## Next Steps

1. **Implement data ingestion pipeline** to populate tables with real data
2. **Build predictive models** for demand forecasting (ARIMA, Prophet, ML)
3. **Create automated reports** (daily, weekly, monthly)
4. **Set up real-time alerts** via email/SMS
5. **Integrate with billing system** for dynamic pricing
6. **Build customer portal** for DR program enrollment
7. **Implement machine learning** for anomaly detection
8. **Create mobile app** for field operations

---

## Support & Troubleshooting

### Issue: No data appearing in dashboard
- Check database connection
- Verify RLS policies allow access
- Ensure data has been inserted
- Check browser console for errors

### Issue: Charts not rendering
- Verify Recharts is installed
- Check data format matches expected schema
- Ensure data is not empty

### Issue: Slow performance
- Add database indexes on frequently queried columns
- Implement data pagination
- Cache frequently accessed data
- Consider materialized views for complex queries

---

## References

- [Supabase Documentation](https://supabase.com/docs)
- [Recharts Documentation](https://recharts.org)
- [Energy Management Best Practices](https://www.iea.org)
- [Grid Stability Standards](https://www.nerc.com)
