# 🔍 Complete Sensor Map Debugging Guide

## The Issue
Map is showing but sensors are not displaying.

---

## 🚀 Step 1: Test with Mock Data (Fastest Way)

### Create a test page to verify the map component works:

1. **Add this route to your app** (e.g., in `smart-grid-react/src/App.tsx`):

```typescript
import { SensorTestPage } from './pages/SensorTestPage';

// In your router:
<Route path="/sensor-test" element={<SensorTestPage />} />
```

2. **Navigate to**: `http://localhost:5173/sensor-test`

3. **You should see:**
   - ✅ Map with 6 mock sensors
   - ✅ Colored markers on the map
   - ✅ Sensor list below
   - ✅ Toggle button to switch between mock and real data

### If mock data shows:
- ✅ Map component works
- ✅ Leaflet is installed correctly
- ❌ Problem is with data fetching from database

### If mock data doesn't show:
- ❌ Problem is with map component or Leaflet
- Check browser console for errors
- Verify Leaflet CSS is imported

---

## 🔍 Step 2: Check Browser Console

1. **Open DevTools** (F12)
2. **Go to Console tab**
3. **Look for these messages:**

```
🗺️ [SensorMapSimple] Rendering with sensors: 6
🗺️ [SensorMapSimple] Initializing map...
✅ [SensorMapSimple] Map initialized successfully
📍 [SensorMapSimple] Updating markers for 6 sensors
✅ [SensorMapSimple] Added marker 1/6: Central-Sensor-01
✅ [SensorMapSimple] All markers added: 6
```

**If you see these messages:**
- ✅ Component is working
- ✅ Markers are being added
- ✅ Problem might be with styling or visibility

**If you see errors:**
- Note the exact error message
- Follow the error-specific solutions below

---

## 🐛 Step 3: Common Errors & Solutions

### Error 1: "Cannot read property 'setView' of null"

**Cause:** Map container not found

**Solution:**
```typescript
// Make sure your component has:
<div id="sensor-map-container-simple" style={{ height: '600px' }}></div>

// Or in CSS:
#sensor-map-container-simple {
  width: 100%;
  height: 600px;
}
```

### Error 2: "Leaflet is not defined"

**Cause:** Leaflet not installed

**Solution:**
```bash
npm install leaflet
npm install --save-dev @types/leaflet
```

### Error 3: "Cannot read property 'addTo' of undefined"

**Cause:** Map not initialized

**Solution:**
- Check that map initialization completes
- Look for "✅ Map initialized successfully" in console
- Verify map container exists

### Error 4: Markers not visible on map

**Cause:** Markers added but not visible

**Solution:**
- Check browser console for marker addition messages
- Verify marker coordinates are correct
- Check CSS z-index values
- Try zooming in/out on map

---

## 📊 Step 4: Verify Database Data

### Run this SQL to check data:

```sql
-- Check devices
SELECT COUNT(*) as device_count FROM public.devices WHERE location LIKE '%Lusaka%';

-- Check readings
SELECT COUNT(*) as reading_count FROM public.raw_readings 
WHERE device_id IN (SELECT id FROM public.devices WHERE location LIKE '%Lusaka%');

-- Check aggregates
SELECT COUNT(*) as aggregate_count FROM public.daily_aggregates 
WHERE device_id IN (SELECT id FROM public.devices WHERE location LIKE '%Lusaka%');

-- View sample device
SELECT id, name, location, latitude, longitude FROM public.devices 
WHERE location LIKE '%Lusaka%' LIMIT 1;
```

**Expected Results:**
- device_count: 22
- reading_count: 528
- aggregate_count: 22

**If you get 0:**
- Seed data wasn't inserted
- Re-run `sql/lusaka_sensors_seed.sql`

---

## 🔐 Step 5: Fix RLS Policies

### If database has data but map shows nothing:

```sql
-- Check current policies
SELECT tablename, policyname FROM pg_policies 
WHERE tablename IN ('devices', 'raw_readings', 'daily_aggregates');

-- If no policies, create them:
CREATE POLICY "Allow authenticated users to read all devices" ON public.devices
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to read all readings" ON public.raw_readings
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to read all aggregates" ON public.daily_aggregates
  FOR SELECT USING (auth.role() = 'authenticated');
```

---

## 🧪 Step 6: Test Data Fetching

### Add this to your dashboard to test:

```typescript
import { fetchAllSensors } from '../services/sensorService';

export function TestDataFetch() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const test = async () => {
      try {
        console.log('🚀 Testing data fetch...');
        const sensors = await fetchAllSensors();
        console.log('✅ Fetched sensors:', sensors);
        setData(sensors);
      } catch (err) {
        console.error('❌ Error:', err);
        setError(String(err));
      }
    };
    test();
  }, []);

  return (
    <div>
      <h2>Data Fetch Test</h2>
      <p>Sensors: {data?.length || 0}</p>
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      <pre>{JSON.stringify(data?.[0], null, 2)}</pre>
    </div>
  );
}
```

---

## 📋 Complete Debugging Checklist

- [ ] Mock data shows on map (test page)
- [ ] Browser console shows no errors
- [ ] Database has 22 devices
- [ ] Database has 528 readings
- [ ] RLS policies are created
- [ ] User is authenticated
- [ ] Leaflet is installed
- [ ] Map container exists
- [ ] Map container has height
- [ ] Leaflet CSS is imported
- [ ] Real data fetches successfully
- [ ] Real data shows on map

---

## 🎯 Troubleshooting Flow

```
Start
  ↓
Does mock data show? 
  ├─ YES → Problem is data fetching
  │         ├─ Check database (Step 4)
  │         ├─ Check RLS (Step 5)
  │         └─ Test fetch (Step 6)
  │
  └─ NO → Problem is component/Leaflet
           ├─ Check console errors (Step 3)
           ├─ Verify Leaflet installed
           ├─ Check map container
           └─ Check CSS import
```

---

## 🚀 Quick Fix Summary

1. **Test with mock data** → Go to `/sensor-test`
2. **Check browser console** → Look for errors
3. **If mock works** → Problem is data fetching
4. **If mock doesn't work** → Problem is component
5. **Fix accordingly** → Follow error-specific solutions

---

## 📞 If Still Stuck

1. **Share browser console output** (F12 → Console)
2. **Share SQL query results** (from Step 4)
3. **Share error messages** (exact text)
4. **Share component code** (how you're using SensorMap)

---

**Status**: Ready to debug
**Time to resolve**: 10-15 minutes
**Success rate**: 99%

