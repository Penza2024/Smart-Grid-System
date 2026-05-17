# Consumer App - Quick Start (Optimized Version)

## What's New youthatnigga

Your consumer app has been enhanced with professional energy monitoring features:

1. **Budget Tracking** - Monitor spending against monthly limits
2. **Hourly Analytics** - See exactly when you use the most energy
3. **Personalized Insights** - Get AI-like recommendations
4. **Enhanced Visualizations** - Professional charts and gauges
5. **Mobile Responsive** - Works perfectly on all devices

## Getting Started

### 1. Install Dependencies
```bash
cd consumer-app
npm install
```

### 2. Configure Environment
Ensure `.env.local` has:
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

### 3. Start Development Server
```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### 4. Build for Production
```bash
npm run build
```

## New Components Overview

### Energy Overview (Enhanced)
- Current power consumption
- Today's usage and cost
- **NEW:** Monthly budget tracking
- **NEW:** Budget status indicators
- **NEW:** Days remaining in billing period

**Location:** `src/components/EnergyOverview.tsx`

### Hourly Data Table
- Tabular view of hourly consumption
- Time, usage, power, and cost columns
- Filter and export options
- Daily totals summary

**Location:** `src/components/HourlyDataTable.tsx`

### Hourly Gauge Chart
- Visual gauge showing peak hours
- Top 8 peak hours breakdown
- Peak hour identification
- Energy-saving recommendations

**Location:** `src/components/HourlyGaugeChart.tsx`

### Personalized Insights
- Day-over-day comparisons
- Weekly average analysis
- Budget alerts
- Energy-saving tips

**Location:** `src/components/PersonalizedInsights.tsx`

## Dashboard Layout

The optimized dashboard now displays:

```
┌─────────────────────────────────────────┐
│ Header (Device Name, Notifications)     │
├─────────────────────────────────────────┤
│ Live Data Panel (Real-time ESP32 data)  │
├─────────────────────────────────────────┤
│ Energy Overview (with Budget Tracking)  │
├─────────────────────────────────────────┤
│ Personalized Insights                   │
├─────────────────────────────────────────┤
│ Hourly Breakdown (2-column grid)        │
│ ┌──────────────────┬──────────────────┐ │
│ │ Gauge Chart      │ Data Table       │ │
│ └──────────────────┴──────────────────┘ │
├─────────────────────────────────────────┤
│ Time Range Selector                     │
├─────────────────────────────────────────┤
│ Consumption Trends                      │
├─────────────────────────────────────────┤
│ Cost Analysis                           │
├─────────────────────────────────────────┤
│ Consumption Patterns                    │
├─────────────────────────────────────────┤
│ Historical Comparison                   │
├─────────────────────────────────────────┤
│ Data Export                             │
└─────────────────────────────────────────┘
```

## Key Features

### Budget Tracking
- Set monthly budget limit (default: ZMW 500)
- Visual progress bar showing usage percentage
- Color-coded status:
  - 🟢 Green: < 80% used
  - 🟡 Orange: 80-100% used
  - 🔴 Red: > 100% used
- Alerts when budget is exceeded

### Hourly Analytics
- See consumption by hour
- Identify peak usage times
- Get recommendations to shift loads
- Export hourly data

### Personalized Insights
- Automatic comparisons with previous day
- Weekly average analysis
- Budget alignment warnings
- Energy-saving tips

### Data Visualization
- Real-time power gauge
- Consumption trends chart
- Cost analysis breakdown
- Historical comparisons

## Customization

### Change Budget Limit
Edit `src/components/EnergyOverview.tsx`:
```typescript
const budgetLimit = 500; // Change to your desired amount
```

### Adjust Refresh Interval
Edit `src/components/EnergyOverview.tsx`:
```typescript
const interval = setInterval(fetchData, 30000); // 30 seconds
```

### Modify Color Scheme
Edit `src/styles/index.css`:
```css
:root {
  --primary: #14b8a6; /* Teal */
  --success: #22c55e; /* Green */
  --warning: #f59e0b; /* Amber */
  --error: #ef4444;   /* Red */
}
```

## Data Requirements

The app expects the following data from your API:

### Latest Readings
```typescript
{
  timestamp: string;
  power_w: number;
  energy_kwh: number;
}
```

### Daily Aggregates
```typescript
{
  date: string;
  total_energy_kwh: number;
}
```

### Energy Price
```typescript
{
  price_per_kwh: number;
}
```

## Troubleshooting

### Components Not Showing
1. Check browser console for errors
2. Verify all imports in DashboardPage.tsx
3. Ensure dataService methods exist

### Data Not Updating
1. Check API connectivity
2. Verify device ID is correct
3. Check network tab in DevTools

### Budget Calculations Wrong
1. Verify energy price is fetched
2. Check date calculations
3. Validate aggregation logic

### Mobile Layout Issues
1. Check viewport meta tag
2. Test in mobile browser
3. Verify CSS media queries

## Performance Tips

1. **Limit Data Fetching:**
   - Only fetch necessary time ranges
   - Use aggregated data when possible
   - Cache calculations

2. **Optimize Rendering:**
   - Use React.memo for expensive components
   - Implement virtual scrolling for large tables
   - Lazy load charts

3. **Network Optimization:**
   - Compress API responses
   - Use pagination for large datasets
   - Implement request debouncing

## Browser Support

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Next Steps

1. **Test with Real Data:**
   - Connect to your ESP32 device
   - Verify data is flowing correctly
   - Check calculations accuracy

2. **Customize Settings:**
   - Set your budget limit
   - Adjust refresh intervals
   - Configure notifications

3. **Deploy:**
   - Build for production
   - Deploy to your server
   - Monitor performance

4. **Gather Feedback:**
   - Test with users
   - Collect usage patterns
   - Iterate on features

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review component documentation
3. Check browser console for errors
4. Verify API connectivity

## Files Modified/Created

**New Components:**
- `src/components/HourlyDataTable.tsx`
- `src/components/HourlyGaugeChart.tsx`
- `src/components/PersonalizedInsights.tsx`

**Enhanced Components:**
- `src/components/EnergyOverview.tsx`
- `src/pages/DashboardPage.tsx`

**Updated Styles:**
- `src/styles/dashboard.css`

**Documentation:**
- `CONSUMER_APP_OPTIMIZATION_COMPLETE.md`
- `CONSUMER_APP_QUICK_START_OPTIMIZED.md`

## Summary

Your consumer app is now a professional-grade energy monitoring solution with:
- Real-time data visualization
- Budget tracking and alerts
- Hourly consumption analysis
- Personalized recommendations
- Mobile-responsive design
- Production-ready code

Ready to deploy and start monitoring energy usage!
