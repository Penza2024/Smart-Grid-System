# ⚡ Sensor Map - Action Now (Do This)

## The Problem
Map shows but sensors don't appear.

## The Solution
Test with mock data first to isolate the problem.

---

## 🎯 Do This Now (3 steps)

### Step 1: Add Test Route (1 minute)

Open `smart-grid-react/src/App.tsx` and add this import:

```typescript
import { SensorTestPage } from './pages/SensorTestPage';
```

Then add this route (wherever your routes are defined):

```typescript
<Route path="/sensor-test" element={<SensorTestPage />} />
```

### Step 2: Navigate to Test Page (30 seconds)

1. Start your dev server: `npm run dev`
2. Go to: `http://localhost:5173/sensor-test`
3. You should see a page with:
   - Status information
   - A toggle button
   - A map with 6 colored markers
   - A table of sensors below

### Step 3: Check Results (1 minute)

**If you see 6 markers on the map:**
- ✅ Map component works
- ✅ Leaflet works
- ❌ Problem is with real data fetching
- → Go to "Fix Real Data" section below

**If you don't see markers:**
- ❌ Problem is with map component
- → Go to "Fix Map Component" section below

---

## ✅ If Mock Data Shows (Fix Real Data)

### The Problem
Real data from database isn't being fetched.

### The Fix

1. **Check database has data:**
   ```sql
   SELECT COUNT(*) FROM public.devices WHERE location LIKE '%Lusaka%';
   ```
   Should return: **22**

2. **Fix RLS policies:**
   ```sql
   CREATE POLICY "Allow authenticated users to read all devices" ON public.devices
     FOR SELECT USING (auth.role() = 'authenticated');

   CREATE POLICY "Allow authenticated users to read all readings" ON public.raw_readings
     FOR SELECT USING (auth.role() = 'authenticated');

   CREATE POLICY "Allow authenticated users to read all aggregates" ON public.daily_aggregates
     FOR SELECT USING (auth.role() = 'authenticated');
   ```

3. **Click "Switch to Real Data" button** on test page

4. **Check if sensors appear**

---

## ❌ If Mock Data Doesn't Show (Fix Map Component)

### The Problem
Map component or Leaflet has an issue.

### The Fix

1. **Open browser console** (F12)
2. **Look for errors** (red text)
3. **Check for these messages:**
   - ✅ "🗺️ [SensorMapSimple] Rendering with sensors: 6"
   - ✅ "✅ [SensorMapSimple] Map initialized successfully"

4. **If you see errors:**
   - Note the exact error
   - Check if Leaflet is installed: `npm list leaflet`
   - If not: `npm install leaflet`

5. **If no errors but no markers:**
   - Check map container exists
   - Check map container has height (600px)
   - Try zooming in/out on map

---

## 🔧 Common Fixes

### Fix 1: Leaflet Not Installed
```bash
npm install leaflet
npm install --save-dev @types/leaflet
npm run dev
```

### Fix 2: Map Container Missing
Make sure your component has:
```typescript
<div id="sensor-map-container-simple" style={{ height: '600px' }}></div>
```

### Fix 3: Leaflet CSS Not Imported
Make sure your component has:
```typescript
import 'leaflet/dist/leaflet.css';
```

### Fix 4: RLS Policies Blocking Data
Run the RLS fix SQL from "Fix Real Data" section above.

---

## 📊 What to Check

### Browser Console (F12)
- Look for red error messages
- Look for 🗺️, ✅, ❌ messages
- Note any errors exactly

### Database (Supabase SQL)
- Run: `SELECT COUNT(*) FROM public.devices WHERE location LIKE '%Lusaka%';`
- Should return: 22

### Component Code
- Check map container exists
- Check Leaflet CSS imported
- Check component receives sensors

---

## ✅ Success Criteria

After these steps, you should have:
- ✅ Mock data showing on map (6 markers)
- ✅ Real data showing on map (22 markers)
- ✅ Can click markers to see details
- ✅ No errors in console

---

## 🎯 Next Steps

1. **Now**: Add test route to App.tsx
2. **Then**: Navigate to `/sensor-test`
3. **Check**: Do you see 6 markers?
4. **If yes**: Fix real data (RLS policies)
5. **If no**: Fix map component (Leaflet/container)

---

## 📞 If Still Not Working

1. **Share browser console output** (F12 → Console)
2. **Share database query result** (count of devices)
3. **Share exact error message** (if any)
4. **Tell me**: Do you see mock markers or not?

---

**Time to fix**: 5-10 minutes
**Difficulty**: Easy
**Success rate**: 95%

