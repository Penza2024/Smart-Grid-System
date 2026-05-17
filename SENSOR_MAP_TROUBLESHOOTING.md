# 🔧 Sensor Map - Troubleshooting Guide

## Problem: Sensors Not Showing on Map

### Quick Diagnosis (2 minutes)

1. **Open Browser Console** (F12)
2. **Look for these messages:**
   - ✅ "🔍 [SensorService] Fetching devices from Lusaka..."
   - ✅ "📊 [SensorService] Devices fetched: 22"
   - ✅ "✅ [SensorService] Sensors data prepared: 22"

3. **If you see errors**, note them and follow the solutions below

---

## Solution 1: Fix RLS Policies (Most Common)

### The Problem
Row Level Security (RLS) policies are blocking access to sensor data.

### The Fix

1. **Open Supabase SQL Editor**
2. **Copy and paste this SQL:**

```sql
-- Enable RLS
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.raw_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_aggregates ENABLE ROW LEVEL SECURITY;

-- Drop old policies
DROP POLICY IF EXISTS "Allow authenticated users to read devices" ON public.devices;
DROP POLICY IF EXISTS "Allow authenticated users to read raw_readings" ON public.raw_readings;
DROP POLICY IF EXISTS "Allow authenticated users to read daily_aggregates" ON public.daily_aggregates;

-- Create new policies
CREATE POLICY "Allow authenticated users to read all devices" ON public.devices
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to read all readings" ON public.raw_readings
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow authenticated users to read all aggregates" ON public.daily_aggregates
  FOR SELECT USING (auth.role() = 'authenticated');
```

3. **Click Run**
4. **Refresh your browser**
5. **Check if sensors appear**

---

## Solution 2: Verify Data Exists

### Check if seed data was inserted

1. **Open Supabase SQL Editor**
2. **Run this query:**

```sql
SELECT COUNT(*) as device_count FROM public.devices WHERE location LIKE '%Lusaka%';
```

**Expected result:** 22

If you get 0, the seed data wasn't inserted. Go back and run `sql/lusaka_sensors_seed.sql`.

---

## Solution 3: Check Component Integration

### Make sure your dashboard component looks like this:

```typescript
import React, { useState, useEffect } from 'react';
import { SensorMap } from '../components/SensorMap';
import { fetchAllSensors } from '../services/sensorService';

export function Dashboard() {
  const [sensors, setSensors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSensors = async () => {
      const data = await fetchAllSensors();
      setSensors(data);
      setLoading(false);
    };

    loadSensors();
  }, []);

  if (loading) return <div>Loading sensors...</div>;

  return (
    <div>
      <h1>Lusaka Sensor Network</h1>
      <SensorMap sensors={sensors} />
    </div>
  );
}
```

---

## Solution 4: Verify Leaflet is Installed

### Check if Leaflet is installed

```bash
npm list leaflet
```

**If not installed:**
```bash
npm install leaflet
npm install --save-dev @types/leaflet
```

---

## Solution 5: Check Map Container

### Make sure your component has the map container

The SensorMap component needs a container with id `sensor-map-container`.

**Check that your CSS has:**

```css
#sensor-map-container {
  width: 100%;
  height: 600px; /* Must have a height */
  border-radius: 0.75rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}
```

---

## Solution 6: Test with Mock Data

### If everything else fails, test with mock data

Replace your dashboard component with:

```typescript
import React from 'react';
import { SensorMap } from '../components/SensorMap';

export function Dashboard() {
  const mockSensors = [
    {
      id: '1',
      name: 'Central-Sensor-01',
      location: 'Lusaka Central - Main Street',
      latitude: -15.3875,
      longitude: 28.3228,
      area: 'Lusaka Central',
      currentPower: 5000,
      dailyUsage: 120,
      peakPower: 8000,
      avgPower: 4000,
      status: 'online' as const,
      lastUpdate: new Date().toLocaleTimeString(),
    },
    {
      id: '2',
      name: 'North-Sensor-01',
      location: 'Lusaka North - Northmead Industrial',
      latitude: -15.3500,
      longitude: 28.3500,
      area: 'Lusaka North',
      currentPower: 6000,
      dailyUsage: 150,
      peakPower: 9000,
      avgPower: 5000,
      status: 'online' as const,
      lastUpdate: new Date().toLocaleTimeString(),
    },
  ];

  return (
    <div>
      <h1>Lusaka Sensor Network</h1>
      <SensorMap sensors={mockSensors} />
    </div>
  );
}
```

**If mock data shows on map:**
- ✅ Component is working
- ❌ Problem is with data fetching
- Go to Solution 1 (RLS policies)

**If mock data doesn't show:**
- ❌ Component has an issue
- Check browser console for errors
- Verify Leaflet is installed
- Check map container exists

---

## Solution 7: Enable Debug Logging

### Add detailed logging to see what's happening

1. **Update `smart-grid-react/src/services/sensorService.ts`**
2. **The file already has logging, just check browser console**
3. **Look for messages starting with 🔍, 📊, ✅, ❌**

---

## Solution 8: Disable RLS Temporarily (Testing Only)

### If nothing else works, disable RLS to test

**⚠️ WARNING: Only for testing, not for production!**

```sql
ALTER TABLE public.devices DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.raw_readings DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_aggregates DISABLE ROW LEVEL SECURITY;
```

**Then:**
1. Refresh browser
2. Check if sensors appear
3. If yes, RLS was the problem
4. Re-enable RLS and use Solution 1

**To re-enable:**
```sql
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.raw_readings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_aggregates ENABLE ROW LEVEL SECURITY;
```

---

## Diagnostic Checklist

- [ ] Seed data inserted (22 devices)
- [ ] RLS policies created
- [ ] Component imported correctly
- [ ] Leaflet installed
- [ ] Map container exists
- [ ] Browser console shows no errors
- [ ] Sensors array has data
- [ ] Mock data shows on map
- [ ] Real data shows on map

---

## Common Error Messages & Solutions

### Error: "Cannot read property 'setView' of null"
**Cause:** Map container not found
**Solution:** Check that `<div id="sensor-map-container">` exists

### Error: "PGRST116 - The result contains 0 rows"
**Cause:** Using `.single()` when no data exists
**Solution:** Already fixed in updated service

### Error: "Permission denied"
**Cause:** RLS policies blocking access
**Solution:** Run Solution 1 (Fix RLS Policies)

### Error: "No devices found!"
**Cause:** Seed data not inserted or RLS blocking
**Solution:** Run Solution 2 (Verify Data) or Solution 1 (Fix RLS)

### Map shows but no markers
**Cause:** Sensors array is empty
**Solution:** Check browser console for fetch errors

### Map looks broken/tiles not loading
**Cause:** Leaflet CSS not imported
**Solution:** Add `import 'leaflet/dist/leaflet.css';` to component

---

## Step-by-Step Troubleshooting

### Step 1: Check Data
```sql
SELECT COUNT(*) FROM public.devices WHERE location LIKE '%Lusaka%';
```
- If 0: Insert seed data
- If 22: Continue to Step 2

### Step 2: Check RLS
```sql
SELECT * FROM pg_policies WHERE tablename = 'devices';
```
- If empty: Create policies (Solution 1)
- If policies exist: Continue to Step 3

### Step 3: Check Component
- Open browser console (F12)
- Look for fetch messages
- If errors: Check error message
- If no messages: Component not running

### Step 4: Test with Mock Data
- Replace sensors with mock data
- If mock shows: Problem is data fetching
- If mock doesn't show: Problem is component

### Step 5: Check Leaflet
```bash
npm list leaflet
```
- If not installed: Install it
- If installed: Check CSS import

---

## Getting Help

### Provide this information:

1. **Browser console output** (F12 → Console)
2. **SQL query results** (from diagnostic queries)
3. **Component code** (how you're using SensorMap)
4. **Error messages** (exact text)
5. **Steps you've tried** (which solutions)

---

## Quick Fix Summary

**Most likely solution (90% of cases):**

1. Open Supabase SQL Editor
2. Run the RLS fix SQL (Solution 1)
3. Refresh browser
4. Sensors should appear

**If that doesn't work:**

1. Check seed data exists (Solution 2)
2. Test with mock data (Solution 6)
3. Check browser console for errors
4. Follow the error-specific solutions above

---

**Status**: Ready to troubleshoot
**Last Updated**: April 22, 2026

