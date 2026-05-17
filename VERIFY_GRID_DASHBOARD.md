# ✅ Verify Grid Dashboard - Supabase Integration

## Quick Verification (5 minutes)

### Step 1: Start Your App
```bash
npm run dev
```

### Step 2: Navigate to Grid Dashboard
- Open your app
- Go to Grid Management Dashboard tab

### Step 3: Check Browser Console (F12)

Look for these messages:
```
🔍 [GridService] Fetching grid metrics from raw readings...
✅ [GridService] Grid metrics calculated: {...}
🔍 [GridService] Fetching location clusters...
✅ [GridService] Clusters created: 5
🔍 [GridService] Fetching demand forecast...
✅ [GridService] Generated forecast: 24
```

### Step 4: Verify Dashboard Displays

Check each tab:

**Overview Tab**
- [ ] Real-time metrics showing
- [ ] Demand forecast chart visible
- [ ] Renewable energy section showing
- [ ] Efficiency metrics displayed

**Map Tab**
- [ ] Map loads with Lusaka centered
- [ ] Location clusters visible
- [ ] Cluster details show on click

**Analytics Tab**
- [ ] Geographic load distribution showing
- [ ] Cluster cards displaying
- [ ] Device counts visible

**Alerts Tab**
- [ ] Alerts section loads
- [ ] Shows any active alerts
- [ ] Anomalies displayed if any

---

## Expected Results

### Grid Metrics
- Total Demand: ~100-150 MW (from sensor data)
- Peak Demand: ~150-200 MW
- Grid Load: 20-40%
- Stability: Stable

### Location Clusters
- **5 clusters** (one per Lusaka area)
- **22 devices** total
- **Power readings** from each location

### Demand Forecast
- **24-hour forecast** showing
- **Peak hours** at 6-9 AM and 6-9 PM
- **Low hours** at 10 PM - 5 AM

### Renewable Integration
- Solar: 50 MW
- Wind: 30 MW
- Hydro: 120 MW
- Total: 200 MW

### Efficiency Metrics
- Power Factor: 0.95
- Efficiency Score: 82/100
- Off-Peak Utilization: 45%

---

## Troubleshooting

### Issue: Dashboard Not Loading

**Check 1**: Browser Console
- Open F12
- Look for red errors
- Note the error message

**Check 2**: Supabase Connection
```typescript
// In browser console:
import { supabase } from './lib/supabaseClient';
const { data, error } = await supabase.from('devices').select('*').limit(1);
console.log(data, error);
```

**Check 3**: Seed Data
```sql
-- In Supabase SQL Editor:
SELECT COUNT(*) FROM public.devices;
SELECT COUNT(*) FROM public.raw_readings;
```

### Issue: No Clusters Showing

**Check**: Devices have location data
```sql
SELECT DISTINCT location FROM public.devices;
```

Should show 5 Lusaka areas.

### Issue: Slow Loading

**Check**: Network tab (F12)
- Look for slow queries
- Check response times
- Verify data size

---

## Data Verification

### Verify Devices
```sql
SELECT COUNT(*) as device_count FROM public.devices;
-- Expected: 22
```

### Verify Readings
```sql
SELECT COUNT(*) as reading_count FROM public.raw_readings;
-- Expected: 528+
```

### Verify Aggregates
```sql
SELECT COUNT(*) as aggregate_count FROM public.daily_aggregates;
-- Expected: 22+
```

### Verify Locations
```sql
SELECT DISTINCT location FROM public.devices ORDER BY location;
-- Expected: 5 Lusaka areas
```

---

## Console Messages Guide

| Message | Meaning |
|---------|---------|
| 🔍 Fetching... | Starting data fetch |
| ✅ Data found | Successfully retrieved |
| ⚠️ No data found | Using defaults |
| ❌ Error | Something went wrong |

---

## Performance Checklist

- [ ] Dashboard loads in < 3 seconds
- [ ] Tabs switch smoothly
- [ ] Map renders without lag
- [ ] Charts display correctly
- [ ] Data updates every 60 seconds
- [ ] No console errors
- [ ] Responsive on mobile

---

## Success Criteria

✅ **All of these should be true:**

1. Dashboard loads without errors
2. Overview tab shows real metrics
3. Map tab shows 5 location clusters
4. Analytics tab shows load distribution
5. Alerts tab loads (may be empty)
6. Console shows fetch messages
7. Data is from Supabase (not hardcoded)
8. Responsive on all devices

---

## If Everything Works

🎉 **Congratulations!**

Your Grid Dashboard is now:
- ✅ Fetching from Supabase
- ✅ Displaying real sensor data
- ✅ Showing location clusters
- ✅ Calculating metrics
- ✅ Generating forecasts
- ✅ Displaying alerts

---

## If Something Doesn't Work

1. **Check browser console** (F12)
2. **Verify seed data** exists
3. **Check RLS policies** allow access
4. **Verify Supabase connection**
5. **Check network tab** for errors
6. **Read error messages** carefully

---

## Next Steps

1. ✅ Verify dashboard works
2. ✅ Check all tabs display data
3. ✅ Monitor console for errors
4. ✅ Test on mobile
5. ✅ Customize as needed
6. ✅ Deploy to production

---

**Time to Verify**: ~5 minutes
**Difficulty**: Easy
**Success Rate**: 95%

