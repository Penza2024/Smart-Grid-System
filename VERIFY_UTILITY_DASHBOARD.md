# Verify Utility Dashboard Setup

## ✅ Frontend Integration Checklist

### Step 1: Verify Files Exist
```bash
# Check all required files exist
ls smart-grid-react/src/components/UtilityDashboard.tsx
ls smart-grid-react/src/services/utilityAnalyticsService.ts
ls smart-grid-react/src/styles/utility-dashboard.css
ls smart-grid-react/src/components/Navigation.tsx
ls smart-grid-react/src/App.tsx
```

**Expected Output:**
```
smart-grid-react/src/components/UtilityDashboard.tsx
smart-grid-react/src/services/utilityAnalyticsService.ts
smart-grid-react/src/styles/utility-dashboard.css
smart-grid-react/src/components/Navigation.tsx
smart-grid-react/src/App.tsx
```

### Step 2: Verify Dependencies
```bash
cd smart-grid-react
npm list recharts
npm list react
npm list react-dom
```

**Expected Output:**
```
recharts@2.10.3
react@18.2.0
react-dom@18.2.0
```

### Step 3: Verify App.tsx Has UtilityDashboard Import
```bash
grep -n "UtilityDashboard" smart-grid-react/src/App.tsx
```

**Expected Output:**
```
2:import { UtilityDashboard } from './components/UtilityDashboard';
```

### Step 4: Verify Navigation.tsx Has Utility Analytics Button
```bash
grep -n "Utility Analytics" smart-grid-react/src/components/Navigation.tsx
```

**Expected Output:**
```
Utility Analytics
```

### Step 5: Build the App
```bash
cd smart-grid-react
npm run build
```

**Expected Output:**
```
✓ built in XXXms
```

**If errors occur:**
- Check console output for specific errors
- Verify all imports are correct
- Verify all files exist
- Check for TypeScript errors

---

## ✅ Database Setup Checklist

### Step 1: Verify Tables Exist
```sql
-- Run in Supabase SQL Editor
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
  'customer_segments', 'customer_classification', 'demand_forecast',
  'grid_health_metrics', 'anomaly_detection_log', 'peak_demand_events',
  'renewable_integration', 'pricing_strategy', 'demand_response_program',
  'customer_enrollment', 'grid_capacity_planning'
)
ORDER BY table_name;
```

**Expected Output:**
```
anomaly_detection_log
customer_classification
customer_enrollment
customer_segments
demand_forecast
demand_response_program
grid_capacity_planning
grid_health_metrics
peak_demand_events
pricing_strategy
renewable_integration
```

### Step 2: Verify Sample Data Exists
```sql
-- Run in Supabase SQL Editor
SELECT 
  (SELECT COUNT(*) FROM customer_segments) as segments,
  (SELECT COUNT(*) FROM demand_forecast) as forecasts,
  (SELECT COUNT(*) FROM grid_health_metrics) as health_metrics,
  (SELECT COUNT(*) FROM renewable_integration) as renewable,
  (SELECT COUNT(*) FROM peak_demand_events) as peak_events,
  (SELECT COUNT(*) FROM pricing_strategy) as pricing,
  (SELECT COUNT(*) FROM grid_capacity_planning) as capacity;
```

**Expected Output:**
```
segments | forecasts | health_metrics | renewable | peak_events | pricing | capacity
---------|-----------|----------------|-----------|-------------|---------|----------
   4     |    168    |      720       |    720    |    ~180     |    2    |    4
```

### Step 3: Verify RLS Policies
```sql
-- Run in Supabase SQL Editor
SELECT tablename, policyname, permissive, roles, qual, with_check
FROM pg_policies
WHERE tablename IN (
  'customer_segments', 'demand_forecast', 'grid_health_metrics',
  'renewable_integration', 'pricing_strategy', 'demand_response_program',
  'grid_capacity_planning'
)
ORDER BY tablename;
```

**Expected Output:**
```
Should show multiple policies for each table
```

### Step 4: Test API Access
```bash
# Replace with your actual credentials
curl -H "Authorization: Bearer [YOUR-ANON-KEY]" \
  "https://[YOUR-PROJECT-ID].supabase.co/rest/v1/customer_segments" \
  -H "apikey: [YOUR-ANON-KEY]"
```

**Expected Output:**
```json
[
  {
    "id": "...",
    "segment_name": "Residential",
    "description": "Typical household consumption",
    ...
  },
  ...
]
```

---

## ✅ Runtime Verification

### Step 1: Start Development Server
```bash
cd smart-grid-react
npm run dev
```

**Expected Output:**
```
  VITE v5.0.0  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### Step 2: Open Browser
- Navigate to: `http://localhost:5173`
- Should see Grid Management System

### Step 3: Check Navigation
- Look for "Utility Analytics" button in navigation
- Should be visible next to "Grid Dashboard"

### Step 4: Click Utility Analytics
- Click "Utility Analytics" button
- Dashboard should load
- Should see 7 tabs: Overview, Demand, Health, Anomalies, Renewable, Pricing, Capacity

### Step 5: Check Console
- Open DevTools (F12)
- Go to Console tab
- Should see no errors
- May see some warnings (normal)

### Step 6: Check Network
- Open DevTools (F12)
- Go to Network tab
- Click on Utility Analytics
- Should see requests to:
  - `/customer_segments`
  - `/demand_forecast`
  - `/grid_health_metrics`
  - `/renewable_integration`
  - `/pricing_strategy`
  - `/demand_response_program`
  - `/grid_capacity_planning`
- All should return 200 status

### Step 7: Verify Data Display
- Overview tab should show:
  - Grid Health Score (0-100)
  - Forecast Accuracy (0-100%)
  - Renewable % (0-100%)
  - Capacity Utilization (0-100%)
  - Unresolved Anomalies (count)
  - Peak Events (count)
  - Top 10 Consumers (table)

- Demand tab should show:
  - Area chart with forecast data
  - List of peak events

- Health tab should show:
  - Line chart with power factor and frequency
  - Grid of stress levels

- Anomalies tab should show:
  - Bar chart with anomaly trends
  - List of unresolved anomalies

- Renewable tab should show:
  - Stacked area chart with generation mix
  - Line chart with renewable percentage

- Pricing tab should show:
  - Pricing strategy cards
  - Demand response program cards

- Capacity tab should show:
  - Regional capacity cards
  - Utilization and investment info

---

## 🔧 Troubleshooting

### Issue: "Cannot find module 'UtilityDashboard'"

**Solution:**
1. Verify file exists: `ls smart-grid-react/src/components/UtilityDashboard.tsx`
2. Check import in App.tsx: `grep "UtilityDashboard" smart-grid-react/src/App.tsx`
3. Restart dev server: `npm run dev`
4. Clear browser cache: Ctrl+Shift+Delete

### Issue: "utilityAnalyticsService is not defined"

**Solution:**
1. Verify file exists: `ls smart-grid-react/src/services/utilityAnalyticsService.ts`
2. Check import in UtilityDashboard.tsx
3. Restart dev server: `npm run dev`

### Issue: Charts not rendering

**Solution:**
1. Verify recharts installed: `npm list recharts`
2. If missing: `npm install recharts`
3. Restart dev server: `npm run dev`
4. Check browser console for errors

### Issue: No data in dashboard

**Solution:**
1. Check database has sample data (see Step 2 above)
2. Check API endpoint is correct in `.env.local`
3. Check API key is correct
4. Check network requests in DevTools
5. Check RLS policies allow access

### Issue: "Loading..." forever

**Solution:**
1. Check browser console for errors
2. Check network tab for failed requests
3. Verify API URL in `.env.local`
4. Verify API key is correct
5. Check database connection

### Issue: CORS errors

**Solution:**
1. Verify API URL is correct
2. Check Supabase CORS settings
3. Verify API key has correct permissions
4. Check browser console for specific error

---

## ✨ Success Criteria

After verification, you should have:

- ✅ All files exist and are correct
- ✅ Dependencies installed
- ✅ App builds without errors
- ✅ Dev server starts successfully
- ✅ Navigation shows "Utility Analytics" button
- ✅ Can click to Utility Analytics
- ✅ Dashboard loads without errors
- ✅ All 7 tabs visible
- ✅ Data displays in charts
- ✅ No console errors
- ✅ Network requests successful (200 status)
- ✅ Charts render correctly
- ✅ Data updates on refresh

---

## 📋 Final Checklist

- [ ] All files exist
- [ ] Dependencies installed
- [ ] App builds successfully
- [ ] Dev server starts
- [ ] Navigation button visible
- [ ] Can navigate to Utility Analytics
- [ ] Dashboard loads
- [ ] All 7 tabs visible
- [ ] Data displays
- [ ] No console errors
- [ ] Network requests successful
- [ ] Charts render
- [ ] Responsive on mobile

---

## 🎉 You're Ready!

If all checks pass, your Utility Analytics Dashboard is fully integrated and ready to use.

**Next Steps:**
1. Explore the dashboard
2. Review the data
3. Understand the insights
4. Plan next enhancements

**For help:**
- See UTILITY_DASHBOARD_SETUP.md
- See UTILITY_ANALYTICS_QUICK_START.md
- Check browser console for errors
- Review code files

**Happy analyzing!** 📊
