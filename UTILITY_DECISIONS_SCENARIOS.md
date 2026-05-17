# Utility Decision-Making Scenarios

Real-world examples of decisions a utility company can make using the analytics system.

---

## Scenario 1: Peak Demand Management

### Situation
It's 6 PM on a hot summer day. The demand forecast predicts 145 MW peak at 7 PM, but grid capacity is only 150 MW. Current utilization is 96%.

### Data Available
```
Grid Metrics:
- Current demand: 144 MW
- Capacity: 150 MW
- Utilization: 96%
- Forecast accuracy: 92%
- Renewable generation: 12% (low due to evening)
- Equipment stress: HIGH

Peak Events (last 7 days):
- 5 events at 7 PM
- Average peak: 142 MW
- Cost impact: ~ZMW 250,000 per event
```

### Decision Options

**Option A: Activate Demand Response Program**
```typescript
const decision = {
  action: 'ACTIVATE_DR_PROGRAM',
  target_reduction_mw: 15,
  incentive_offered: 0.50, // ZMW per kWh
  estimated_cost: 15 * 1000 * 0.50 = 7500, // ZMW
  expected_outcome: 'Reduce peak to 130 MW (safe margin)',
  timeline: 'Immediate (30 min notice)',
};
```

**Option B: Load Shifting**
```typescript
const decision = {
  action: 'LOAD_SHIFTING',
  shift_to_offpeak: true,
  incentive_offered: 0.35, // ZMW per kWh
  target_shift_mw: 10,
  estimated_cost: 10 * 1000 * 0.35 = 3500, // ZMW
  expected_outcome: 'Reduce peak to 135 MW',
  timeline: '2-4 hours (advance notice)',
};
```

**Option C: Emergency Generation**
```typescript
const decision = {
  action: 'ACTIVATE_BACKUP_GENERATION',
  capacity_mw: 20,
  cost_per_mwh: 2500, // ZMW
  estimated_cost: 20 * 2500 = 50000, // ZMW
  expected_outcome: 'Increase capacity to 170 MW',
  timeline: '1-2 hours (startup time)',
};
```

### Recommended Decision
**Activate DR Program + Load Shifting**
- Combined reduction: 25 MW
- Total cost: ZMW 11,000
- Outcome: Peak reduced to 120 MW (safe)
- Avoids expensive emergency generation

### Implementation
```typescript
async function managePeakDemand() {
  const metrics = await utilityAnalyticsService.getUtilityDashboardMetrics();
  
  if (metrics.capacityUtilization > 95) {
    // Activate DR program
    const drPrograms = await utilityAnalyticsService.getDemandResponsePrograms();
    const peakShaving = drPrograms.find(p => p.program_name === 'Peak Shaving');
    
    // Notify enrolled customers
    await notifyCustomers({
      program_id: peakShaving.id,
      message: 'Peak demand alert: Incentive available for reducing consumption',
      incentive: 0.50,
    });
    
    // Monitor reduction
    const reduction = await monitorDemandReduction(30); // 30 min
    if (reduction < 15) {
      // Activate load shifting as backup
      await activateLoadShifting();
    }
  }
}
```

---

## Scenario 2: Dynamic Pricing Strategy

### Situation
Analysis shows that 40% of peak demand comes from 10% of customers. The utility wants to reduce peak demand without affecting low-income customers.

### Data Available
```
Customer Segmentation:
- Residential: 70% (avg 15 kWh/day)
- Commercial: 20% (avg 50 kWh/day)
- Industrial: 8% (avg 200 kWh/day)
- Agricultural: 2% (avg 30 kWh/day)

Peak Hour Analysis:
- 18:00-22:00: 60% of daily consumption
- Industrial customers: 80% of peak demand
- Residential customers: 15% of peak demand

Current Pricing:
- Flat rate: ZMW 1.35/kWh
- Revenue: ZMW 2.5M/month
```

### Decision Options

**Option A: Time-of-Use Pricing**
```typescript
const strategy = {
  name: 'Time-of-Use',
  base_rate: 1.25,
  peak_hours: '18:00-22:00',
  peak_multiplier: 1.5,
  off_peak_hours: '22:00-06:00',
  off_peak_discount: 0.2,
  
  expected_impact: {
    peak_reduction: '15-20%',
    off_peak_increase: '10-15%',
    revenue_change: '+5-8%',
    customer_satisfaction: 'Medium (some resistance)',
  },
};
```

**Option B: Tiered Pricing by Segment**
```typescript
const strategy = {
  name: 'Segment-Based Pricing',
  
  residential: {
    base_rate: 1.20,
    peak_multiplier: 1.2,
    off_peak_discount: 0.25,
    rationale: 'Protect low-income households',
  },
  
  commercial: {
    base_rate: 1.30,
    peak_multiplier: 1.6,
    off_peak_discount: 0.15,
    rationale: 'Incentivize flexible operations',
  },
  
  industrial: {
    base_rate: 1.15,
    peak_multiplier: 2.0,
    off_peak_discount: 0.30,
    rationale: 'Maximize peak reduction from largest consumers',
  },
  
  expected_impact: {
    peak_reduction: '25-30%',
    revenue_change: '+8-12%',
    customer_satisfaction: 'High (fair pricing)',
  },
};
```

**Option C: Demand Charge Model**
```typescript
const strategy = {
  name: 'Demand Charge',
  
  energy_charge: 1.10, // ZMW/kWh
  demand_charge: 500, // ZMW/kW of peak usage
  
  expected_impact: {
    peak_reduction: '30-35%',
    revenue_change: '+15-20%',
    customer_satisfaction: 'Low (complex billing)',
  },
};
```

### Recommended Decision
**Tiered Pricing by Segment**
- Protects residential customers
- Incentivizes industrial load shifting
- Achieves 25-30% peak reduction
- Increases revenue by 8-12%
- Maintains customer satisfaction

### Implementation
```typescript
async function implementDynamicPricing() {
  // Get customer segments
  const segments = await utilityAnalyticsService.getCustomerSegmentDistribution();
  
  // Create tiered pricing strategy
  const strategy = {
    strategy_name: 'Segment-Based Pricing',
    description: 'Different rates for different customer types',
    base_rate_zmw: 1.25,
    peak_multiplier: 1.5,
    off_peak_discount: 0.2,
    peak_hours: '18:00-22:00',
    off_peak_hours: '22:00-06:00',
    active: true,
  };
  
  await utilityAnalyticsService.createPricingStrategy(strategy);
  
  // Notify customers
  segments.forEach(seg => {
    notifyCustomers({
      segment: seg.segment,
      message: `New pricing strategy effective next month`,
      details: getPricingDetails(seg.segment),
    });
  });
  
  // Monitor impact
  const impact = await monitorPricingImpact(30); // 30 days
  console.log('Peak reduction:', impact.peak_reduction);
  console.log('Revenue change:', impact.revenue_change);
}
```

---

## Scenario 3: Anomaly Investigation

### Situation
The system detected 47 unresolved anomalies in the last 24 hours. Most are "LOW_POWER_FACTOR" warnings from commercial customers.

### Data Available
```
Anomaly Summary:
- LOW_POWER_FACTOR: 35 (94% of anomalies)
- POWER_SPIKE: 8
- FREQUENCY_DEVIATION: 4

Affected Devices:
- Commercial zone: 28 devices
- Industrial zone: 12 devices
- Residential zone: 7 devices

Confidence Scores:
- Average: 0.87
- Range: 0.75-0.95

Cost Impact:
- Estimated line losses: +2.3%
- Estimated cost: ZMW 15,000/day
```

### Decision Options

**Option A: Investigate & Correct**
```typescript
const action = {
  type: 'INVESTIGATE_AND_CORRECT',
  
  steps: [
    'Contact affected commercial customers',
    'Recommend power factor correction equipment',
    'Offer rebate program (50% of equipment cost)',
    'Schedule follow-up measurements',
  ],
  
  timeline: '2-4 weeks',
  cost: 'ZMW 50,000 (rebates)',
  expected_benefit: 'Reduce line losses by 1.5-2%',
  roi: '3-4 months',
};
```

**Option B: Demand Response Incentive**
```typescript
const action = {
  type: 'DEMAND_RESPONSE_INCENTIVE',
  
  program: 'Power Factor Correction Program',
  incentive: 0.25, // ZMW per kWh of corrected load
  duration: '6 months',
  
  expected_impact: {
    participation_rate: '60-70%',
    power_factor_improvement: '0.85 -> 0.95',
    line_loss_reduction: '1-1.5%',
  },
  
  cost: 'ZMW 30,000',
  roi: '2-3 months',
};
```

**Option C: Automated Correction**
```typescript
const action = {
  type: 'AUTOMATED_CORRECTION',
  
  technology: 'Smart capacitor banks',
  deployment: 'At substation level',
  
  cost: 'ZMW 200,000 (capital)',
  timeline: '3-6 months',
  
  expected_benefit: {
    line_loss_reduction: '2-3%',
    annual_savings: 'ZMW 100,000+',
    maintenance: 'Minimal',
  },
  
  roi: '2 years',
};
```

### Recommended Decision
**Investigate & Correct + Demand Response Incentive**
- Immediate action (investigation)
- Medium-term incentive program
- Total cost: ZMW 80,000
- Expected benefit: 1.5-2% line loss reduction
- ROI: 2-3 months

### Implementation
```typescript
async function investigateAnomalies() {
  const anomalies = await utilityAnalyticsService.getUnresolvedAnomalies();
  
  // Group by type
  const byType = groupBy(anomalies, 'anomaly_type');
  
  // Handle low power factor
  if (byType['LOW_POWER_FACTOR']?.length > 30) {
    // Create investigation task
    const investigation = {
      type: 'LOW_POWER_FACTOR',
      affected_devices: byType['LOW_POWER_FACTOR'].length,
      priority: 'HIGH',
      assigned_to: 'Field Operations Team',
      deadline: addDays(new Date(), 7),
    };
    
    // Create incentive program
    const program = {
      program_name: 'Power Factor Correction',
      description: 'Incentive for improving power factor',
      target_reduction_mw: 5,
      incentive_per_kwh_zmw: 0.25,
      enrolled_customers: 0,
      active: true,
    };
    
    await utilityAnalyticsService.createDemandResponseProgram(program);
    
    // Notify customers
    byType['LOW_POWER_FACTOR'].forEach(anomaly => {
      notifyCustomer({
        device_id: anomaly.device_id,
        message: 'Power factor correction incentive available',
        incentive: 0.25,
      });
    });
  }
}
```

---

## Scenario 4: Renewable Integration Planning

### Situation
Solar generation has increased to 35% of peak demand on sunny days, but the grid wasn't designed for this variability. Battery storage is at 60% capacity.

### Data Available
```
Renewable Generation:
- Solar: 35% of peak (variable)
- Wind: 15% of peak (stable)
- Hydro: 20% of peak (controllable)
- Total renewable: 70% of peak

Grid Impact:
- Frequency fluctuations: ±0.3 Hz (target: ±0.1 Hz)
- Voltage variations: ±5% (target: ±3%)
- Battery charge cycles: 2-3 per day (target: 1 per day)

Forecast:
- Solar capacity growing 20% annually
- Wind capacity growing 10% annually
- Current battery capacity: 100 MWh
```

### Decision Options

**Option A: Expand Battery Storage**
```typescript
const decision = {
  action: 'EXPAND_BATTERY_STORAGE',
  
  capacity_addition: 150, // MWh
  technology: 'Lithium-ion',
  cost: 'ZMW 75M',
  timeline: '18-24 months',
  
  expected_benefit: {
    frequency_stability: '±0.1 Hz (target achieved)',
    voltage_stability: '±2% (improved)',
    renewable_integration: '90%+ (from 70%)',
    battery_cycle_life: 'Extended to 10+ years',
  },
  
  roi: '8-10 years',
};
```

**Option B: Demand Response for Renewable Smoothing**
```typescript
const decision = {
  action: 'DEMAND_RESPONSE_FOR_RENEWABLE_SMOOTHING',
  
  program: 'Flexible Load Program',
  target_flexibility: 20, // MW
  incentive: 0.40, // ZMW per kWh
  
  mechanism: [
    'Water heater load shifting',
    'EV charging optimization',
    'Industrial process flexibility',
    'HVAC pre-cooling/heating',
  ],
  
  cost: 'ZMW 5M (incentives)',
  timeline: '6-12 months',
  
  expected_benefit: {
    frequency_stability: '±0.15 Hz (improved)',
    renewable_integration: '80%+ (from 70%)',
    customer_engagement: 'High',
  },
  
  roi: '1-2 years',
};
```

**Option C: Smart Grid & Forecasting**
```typescript
const decision = {
  action: 'SMART_GRID_AND_FORECASTING',
  
  components: [
    'Advanced solar forecasting (ML)',
    'Smart inverters',
    'Real-time demand response',
    'Predictive battery management',
  ],
  
  cost: 'ZMW 20M',
  timeline: '12-18 months',
  
  expected_benefit: {
    forecast_accuracy: '95%+ (from 85%)',
    renewable_integration: '85%+ (from 70%)',
    operational_efficiency: '+15%',
  },
  
  roi: '3-5 years',
};
```

### Recommended Decision
**Combination: Smart Grid + Demand Response + Battery Expansion**
- Phase 1 (6 months): Smart grid & forecasting
- Phase 2 (12 months): Demand response program
- Phase 3 (18 months): Battery expansion
- Total cost: ZMW 100M
- Expected renewable integration: 90%+
- ROI: 5-7 years

### Implementation
```typescript
async function planRenewableIntegration() {
  const renewable = await utilityAnalyticsService.getRenewableIntegration(30);
  
  // Calculate variability
  const percentages = renewable.map(r => r.renewable_percentage);
  const variance = calculateVariance(percentages);
  const stdDev = Math.sqrt(variance);
  
  if (stdDev > 15) {
    console.log('High renewable variability detected');
    
    // Recommend battery expansion
    const recommendation = {
      action: 'EXPAND_BATTERY_STORAGE',
      current_capacity: 100,
      recommended_capacity: 250,
      rationale: `Variability (${stdDev.toFixed(1)}%) exceeds safe threshold`,
    };
    
    // Create capacity planning entry
    const planning = {
      region_name: 'Grid-wide',
      current_capacity_mw: 500,
      peak_demand_mw: 450,
      utilization_percentage: 90,
      projected_growth_percentage: 20,
      recommended_investment_zmw: 75000000,
      priority_level: 'HIGH',
    };
    
    console.log('Recommendation:', recommendation);
  }
}
```

---

## Scenario 5: Capacity Planning & Investment

### Situation
The North Zone is experiencing rapid growth. Peak demand has grown from 350 MW (2 years ago) to 450 MW (today), and is projected to reach 520 MW in 2 years.

### Data Available
```
North Zone Metrics:
- Current capacity: 500 MW
- Current peak demand: 450 MW
- Utilization: 90%
- Growth rate: 50 MW/year
- Projected 2-year demand: 520 MW

Capacity Shortfall:
- In 2 years: 520 - 500 = 20 MW deficit
- Safety margin: 0 MW (target: 50 MW)
- Total investment needed: 70 MW

Investment Options:
1. New generation: ZMW 35M per 10 MW
2. Transmission upgrade: ZMW 25M per 10 MW
3. Demand management: ZMW 5M per 10 MW reduction
```

### Decision Options

**Option A: New Generation**
```typescript
const decision = {
  action: 'BUILD_NEW_GENERATION',
  
  capacity: 70, // MW
  technology: 'Natural gas combined cycle',
  cost: 'ZMW 245M',
  timeline: '3-4 years',
  
  pros: [
    'Reliable baseload power',
    'Flexible dispatch',
    'Proven technology',
  ],
  
  cons: [
    'High capital cost',
    'Long construction time',
    'Ongoing fuel costs',
    'Environmental impact',
  ],
  
  roi: '8-10 years',
};
```

**Option B: Transmission Upgrade**
```typescript
const decision = {
  action: 'UPGRADE_TRANSMISSION',
  
  capacity: 70, // MW
  technology: 'High-voltage transmission lines',
  cost: 'ZMW 175M',
  timeline: '2-3 years',
  
  pros: [
    'Lower cost than generation',
    'Faster deployment',
    'Enables renewable integration',
  ],
  
  cons: [
    'Land acquisition challenges',
    'Environmental concerns',
    'Doesn\'t add generation',
  ],
  
  roi: '6-8 years',
};
```

**Option C: Demand Management**
```typescript
const decision = {
  action: 'DEMAND_MANAGEMENT',
  
  target_reduction: 70, // MW
  
  programs: [
    'Energy efficiency rebates: 20 MW',
    'Demand response programs: 30 MW',
    'Time-of-use pricing: 15 MW',
    'Industrial load shifting: 5 MW',
  ],
  
  cost: 'ZMW 35M',
  timeline: '2-3 years',
  
  pros: [
    'Lowest cost',
    'Fastest deployment',
    'Customer engagement',
    'Sustainable',
  ],
  
  cons: [
    'Uncertain participation',
    'Ongoing incentives',
    'Behavioral change required',
  ],
  
  roi: '2-3 years',
};
```

### Recommended Decision
**Hybrid Approach: Demand Management + Transmission Upgrade**
- Phase 1 (Year 1): Demand management (20 MW reduction, ZMW 10M)
- Phase 2 (Year 2-3): Transmission upgrade (50 MW, ZMW 175M)
- Total cost: ZMW 185M
- Timeline: 3 years
- Outcome: 70 MW additional capacity
- ROI: 4-5 years
- Benefits: Sustainable, cost-effective, customer engagement

### Implementation
```typescript
async function planCapacityExpansion() {
  const planning = await utilityAnalyticsService.getCapacityPlanning();
  
  const northZone = planning.find(p => p.region_name === 'North Zone');
  
  if (northZone.utilization_percentage > 85) {
    // Create expansion plan
    const plan = {
      region: 'North Zone',
      current_capacity: northZone.current_capacity_mw,
      projected_demand: 520,
      shortfall: 20,
      safety_margin_needed: 50,
      total_expansion_needed: 70,
      
      phases: [
        {
          phase: 1,
          year: 2024,
          action: 'Demand management programs',
          capacity_mw: 20,
          cost_zmw: 10000000,
        },
        {
          phase: 2,
          year: 2025,
          action: 'Transmission upgrade',
          capacity_mw: 50,
          cost_zmw: 175000000,
        },
      ],
      
      total_cost: 185000000,
      timeline_years: 3,
      roi_years: 4,
    };
    
    console.log('Capacity expansion plan:', plan);
    
    // Notify stakeholders
    notifyStakeholders({
      plan: plan,
      priority: 'HIGH',
      deadline: addMonths(new Date(), 3),
    });
  }
}
```

---

## Summary: Decision Framework

### When to Use Each Feature

| Situation | Feature | Action |
|-----------|---------|--------|
| Peak demand > 90% capacity | Demand Forecast | Activate DR program |
| Unresolved anomalies > 30 | Anomaly Detection | Investigate & correct |
| Renewable variability high | Renewable Integration | Expand storage |
| Customer segment imbalance | Customer Segmentation | Adjust pricing |
| Capacity utilization > 85% | Capacity Planning | Plan expansion |
| Forecast accuracy < 75% | Demand Forecasting | Improve model |
| Line losses > 5% | Grid Health | Investigate losses |

### Key Metrics to Monitor

1. **Grid Health Score** - Overall stability
2. **Capacity Utilization** - Expansion trigger
3. **Forecast Accuracy** - Model quality
4. **Renewable Percentage** - Integration level
5. **Anomaly Count** - System health
6. **Peak Demand Trend** - Growth rate
7. **Customer Satisfaction** - Program acceptance

### Decision-Making Process

```
1. Monitor Metrics
   ↓
2. Identify Issue
   ↓
3. Analyze Options
   ↓
4. Calculate Impact
   ↓
5. Recommend Decision
   ↓
6. Implement Action
   ↓
7. Monitor Results
   ↓
8. Adjust as Needed
```

---

**These scenarios demonstrate how utility analytics drives real business decisions and creates value.**
