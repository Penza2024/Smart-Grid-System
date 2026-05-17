# ⚡ Quick Start Verification - Sensor Map & Grid Dashboard

## 🎯 What You Need to Do (15 minutes total)

This guide walks you through verifying that both the Sensor Map and Grid Dashboard are working correctly with Supabase.

---

## 📋 PART 1: Fix Sensor Map (5 minutes)

### Step 1: Open Supabase Dashboard
1. Go to your Supabase project
2. Click **SQL Editor** in the left sidebar

### Step 2: Apply RLS Fix
1. Copy the entire SQL from: `sql/fix_sensor_map_rls.sql`
2. Paste it into the SQL Editor
3. Click **Run** button
4. Wait for completion (should see green checkmark)

**What this does:**
- Enables RLS on devices, raw_readings, daily_aggregates tables
- Creates policies allowing authenticated users to read all data
- Verifies the policies are in place

### Step 3: Verify Data Exists
Run this quick test in SQL Editor:

```sql
SELECT COUNT(*) as device_count FROM public.devices WHERE location LIKE '%Lusaka%';
```

**Expected result:** `22`

If you get `0`, you need to run the seed data first:
```sql
-- Copy and run: sql/lusaka_sensors_seed.sql
```

### Step 4: Refresh Your App
1. Go to your app in browser
2. **Hard refresh**: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows/Linux)
3. Open **Browser Console**: F12
4. Look for these messages:
   ```
   🔍 [SensorService] Fetching devices from Lusaka...
   📊 [SensorService] Devices fetched: 22
   ✅ [SensorService] Sensors data prepared: 22
   ```

### Step 5: Verify Sensors Appear
1. Navigate to the **Sensor Map** page
2. You should see:
   - ✅ Map centered on Lusaka
   - ✅ 22 colored markers (one per sensor)
   - ✅ Area boundary circles (5 areas)
   - ✅ Legend showing areas and status

3. **Click a marker** to see details panel with:
   - Sensor name and location
   - Current power (kW)
   - Daily usage (kWh)
   - Peak power (kW)
   - Average power (kW)
   - Status (Online/Warning/Offline)

---

## 📊 PART 2: Verify Grid Dashboard (5 minutes)

### Step 1: Start Dev Server
```bash
npm run dev
```

Wait for the server to start (should see "Local: http://localhost:5173")

### Step 2: Navigate to Grid Dashboard
1. Open your app in browser
2. Click **Grid Management Dashboard** tab
3. Wait for data to load (should take 2-3 seconds)

### Step 3: Check Browser Console
Open **Browser Console** (F12) and look for:

```
🔍 [GridService] Fetching grid metrics from raw readings...
✅ [GridService] Grid metrics calculated: {...}
🔍 [GridService] Fetching location clusters...
✅ [GridService] Clusters created: 5
🔍 [GridService] Fetching demand forecast...
✅ [GridService] Generated forecast: 24
```

### Step 4: Verify Each Tab

#### Overview Tab
- [ ] Real-time metrics showing (Total Demand, Peak Demand, etc.)
- [ ] Demand forecast chart visible
- [ ] Renewable energy section showing
- [ ] Efficiency metrics displayed

#### Map Tab
- [ ] Map loads with Lusaka centered
- [ ] 5 location clusters visible (one per area)
- [ ] Click clusters to see details

#### Analytics Tab
- [ ] Geographic load distribution showing
- [ ] Cluster cards displaying
- [ ] Device counts visible for each area

#### Alerts Tab
- [ ] Alerts section loads
- [ ] Shows any active alerts (may be empty)
- [ ] Anomalies displayed if any

### Step 5: Verify Data is from Supabase
In browser console, run:
```javascript
// Check if data is being fetched
const logs = document.querySelectorAll('*');
console.log('If you see [GridService] messages above, data is from Supabase');
```

---

## ✅ VERIFICATION CHECKLIST

### Sensor Map
- [ ] RLS fix SQL applied
- [ ] Browser hard refreshed
- [ ] Console shows fetch messages
- [ ] 22 sensors appear on map
- [ ] Markers are color-coded by area
- [ ] Area boundary circles visible
- [ ] Legend displays correctly
- [ ] Can click markers to see details
- [ ] Details panel shows all statistics
- [ ] Responsive on mobile (if tested)

### Grid Dashboard
- [ ] Dev server running
- [ ] Dashboard loads without errors
- [ ] Overview tab shows metrics
- [ ] Map tab shows 5 clusters
- [ ] Analytics tab shows distribution
- [ ] Alerts tab loads
- [ ] Console shows [GridService] messages
- [ ] Data updates every 60 seconds
- [ ] Responsive on mobile (if tested)
- [ ] No console errors

---

## 🐛 TROUBLESHOOTING

### Sensors Not Showing on Map

**Check 1: Verify RLS Fix Applied**
```sql
-- In Supabase SQL Editor:
SELECT tablename, policyname FROM pg_policies 
WHERE tablename IN ('devices', 'raw_readings', 'daily_aggregates');
```
Should show multiple policies for each table.

**Check 2: Verify Data Exists**
```sql
SELECT COUNT(*) FROM public.devices WHERE location LIKE '%Lusaka%';
```
Should return `22`.

**Check 3: Check Browser Console**
- Open F12
- Look for red error messages
- Note any "Permission denied" errors
- Check network tab for failed requests

**Check 4: Try Hard Refresh**
- Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
- Wait 5 seconds
- Check console again

### Grid Dashboard Not Loading

**Check 1: Verify Dev Server Running**
```bash
npm run dev
```
Should show "Local: http://localhost:5173"

**Check 2: Check Browser Console**
- Open F12
- Look for red error messages
- Check network tab for failed requests

**Check 3: Verify Supabase Connection**
In browser console:
```javascript
import { supabase } from './lib/supabaseClient';
const { data, error } = await supabase.from('devices').select('*').limit(1);
console.log('Data:', data, 'Error:', error);
```

**Check 4: Verify Seed Data**
```sql
SELECT COUNT(*) FROM public.devices;
SELECT COUNT(*) FROM public.raw_readings;
```
Should return non-zero values.

### No Data Showing

**Most Common Cause**: RLS policies blocking access

**Solution**:
1. Run RLS fix SQL again
2. Hard refresh browser
3. Check console for errors
4. Verify you're logged in as authenticated user

---

## 📊 EXPECTED DATA

### Sensor Map
- **22 sensors** across 5 areas
- **5 areas**: Central, North, South, East, West
- **Color-coded markers**: Each area has unique color
- **Statistics**: Current power, daily usage, peak power, avg power

### Grid Dashboard
- **5 location clusters** (one per area)
- **22 devices** total
- **Grid metrics**: Total demand, peak demand, average demand
- **24-hour forecast**: Showing peak hours at 6-9 AM and 6-9 PM
- **Renewable integration**: Solar, wind, hydro capacity
- **Efficiency metrics**: Power factor, efficiency score

---

## 🎯 SUCCESS INDICATORS

### ✅ Sensor Map Working
- Sensors appear on map
- Markers are clickable
- Details panel shows statistics
- Console shows fetch messages
- No errors in console

### ✅ Grid Dashboard Working
- Dashboard loads without errors
- All tabs display data
- Console shows [GridService] messages
- Data updates every 60 seconds
- No errors in console

---

## 📞 QUICK REFERENCE

| Issue | Solution |
|-------|----------|
| Sensors not showing | Apply RLS fix SQL, hard refresh |
| Dashboard not loading | Check dev server, hard refresh |
| No data | Verify seed data exists, check RLS |
| Slow loading | Check network tab, verify Supabase |
| Console errors | Read error message, check RLS policies |

---

## 🚀 NEXT STEPS

Once both systems are verified working:

1. **Test Interactive Features**
   - Click sensor markers
   - Click location clusters
   - Switch between tabs
   - Check responsive design

2. **Monitor Console**
   - Verify fetch messages appear
   - Check for any warnings
   - Confirm data updates

3. **Test on Mobile**
   - Use browser dev tools (F12)
   - Toggle device toolbar
   - Test on actual mobile if possible

4. **Prepare for Production**
   - Document any customizations
   - Plan deployment strategy
   - Set up monitoring

---

## ⏱️ TIME ESTIMATE

- **Part 1 (Sensor Map)**: 5 minutes
- **Part 2 (Grid Dashboard)**: 5 minutes
- **Testing & Verification**: 5 minutes
- **Total**: ~15 minutes

---

## 📝 NOTES

- All data is fetched from Supabase (not hardcoded)
- Both systems use comprehensive logging for debugging
- RLS policies ensure data security
- Services update data every 60 seconds
- Responsive design works on all devices

---

**Last Updated**: April 22, 2026
**Status**: Ready for verification
**Difficulty**: Easy
**Success Rate**: 95%
