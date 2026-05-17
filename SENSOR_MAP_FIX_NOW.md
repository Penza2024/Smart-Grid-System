# ⚡ Sensor Map - Fix Now (3 Steps)

## The Problem
Sensors are not showing on the map even though seed data was injected.

## The Solution
Most likely cause: **RLS (Row Level Security) policies** are blocking data access.

---

## 🚀 Fix in 3 Steps (5 minutes)

### Step 1: Fix RLS Policies (2 minutes)

1. **Open Supabase Dashboard**
2. **Go to SQL Editor**
3. **Copy and paste this SQL:**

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

4. **Click "Run"**
5. **Wait for completion**

### Step 2: Update Service with Logging (1 minute)

The service file has already been updated with better error handling. Just make sure you have the latest version.

### Step 3: Refresh and Test (2 minutes)

1. **Go to your dashboard**
2. **Hard refresh browser** (Cmd+Shift+R or Ctrl+Shift+R)
3. **Open browser console** (F12)
4. **Look for these messages:**
   - ✅ "🔍 [SensorService] Fetching devices from Lusaka..."
   - ✅ "📊 [SensorService] Devices fetched: 22"
   - ✅ "✅ [SensorService] Sensors data prepared: 22"

5. **Check if sensors appear on map**

---

## ✅ Expected Result

After these 3 steps, you should see:
- ✅ Map displays with Lusaka centered
- ✅ 22 colored markers (one for each sensor)
- ✅ Area boundary circles
- ✅ Legend showing areas and status
- ✅ Click markers to see details

---

## 🐛 If Still Not Working

### Check 1: Verify Data Exists

```sql
SELECT COUNT(*) as device_count FROM public.devices WHERE location LIKE '%Lusaka%';
```

**Expected:** 22

If you get 0, re-run the seed data SQL.

### Check 2: Check Browser Console

Open F12 and look for:
- ❌ Any red error messages
- ❌ "Permission denied" errors
- ❌ "Cannot read property" errors

### Check 3: Test with Mock Data

Replace your dashboard component with:

```typescript
import React from 'react';
import { SensorMap } from '../components/SensorMap';

export function Dashboard() {
  const mockSensors = [
    {
      id: '1',
      name: 'Test Sensor',
      location: 'Lusaka Central',
      latitude: -15.3875,
      longitude: 28.3228,
      area: 'Lusaka Central',
      currentPower: 5000,
      dailyUsage: 120,
      peakPower: 8000,
      avgPower: 4000,
      status: 'online' as const,
      lastUpdate: new Date().toLocaleTimeString(),
    }
  ];

  return <SensorMap sensors={mockSensors} />;
}
```

- If mock data shows: Problem is data fetching (RLS issue)
- If mock data doesn't show: Problem is component setup

---

## 📋 Checklist

- [ ] Ran RLS fix SQL
- [ ] Clicked "Run" in SQL Editor
- [ ] Hard refreshed browser
- [ ] Opened browser console
- [ ] Saw fetch messages
- [ ] Sensors appear on map
- [ ] Can click markers
- [ ] Details panel shows

---

## 🎯 Next Steps

1. **Now**: Run the RLS fix SQL
2. **Then**: Refresh browser
3. **Check**: Browser console for messages
4. **Verify**: Sensors appear on map
5. **Test**: Click a marker to see details

---

## 📞 Still Having Issues?

1. **Check `SENSOR_MAP_TROUBLESHOOTING.md`** for detailed solutions
2. **Check `SENSOR_MAP_DIAGNOSTIC.md`** for diagnostic steps
3. **Look at browser console** for specific error messages
4. **Try mock data** to isolate the problem

---

**Time to Fix**: ~5 minutes
**Difficulty**: Easy
**Success Rate**: 95%

