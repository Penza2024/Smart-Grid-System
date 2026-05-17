# 🔍 Sensor Map Diagnostic Guide

## Issue: Sensors Not Showing on Map

### Possible Causes

1. **RLS Policies blocking data access**
2. **Data not being fetched from database**
3. **Component not receiving sensor data**
4. **Map container not initialized**
5. **Leaflet CSS not imported**

---

## Step 1: Verify Data in Database

Run this SQL in Supabase to check if data exists:

```sql
-- Check if devices were created
SELECT COUNT(*) as device_count FROM public.devices WHERE location LIKE '%Lusaka%';

-- Check if raw readings exist
SELECT COUNT(*) as reading_count FROM public.raw_readings 
WHERE device_id IN (SELECT id FROM public.devices WHERE location LIKE '%Lusaka%');

-- Check if daily aggregates exist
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

---

## Step 2: Fix RLS Policies

The issue is likely that RLS policies are blocking access. Run this SQL:

```sql
-- Disable RLS temporarily to test (NOT for production)
ALTER TABLE public.devices DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.raw_readings DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_aggregates DISABLE ROW LEVEL SECURITY;

-- Or create proper RLS policies
CREATE POLICY "Allow all authenticated users to read devices" ON public.devices
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow all authenticated users to read raw_readings" ON public.raw_readings
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow all authenticated users to read daily_aggregates" ON public.daily_aggregates
  FOR SELECT USING (auth.role() = 'authenticated');
```

---

## Step 3: Add Debug Logging

Update `smart-grid-react/src/services/sensorService.ts`:

```typescript
export async function fetchAllSensors(): Promise<SensorData[]> {
  try {
    console.log('🔍 Fetching devices...');
    
    // Fetch devices with their latest readings
    const { data: devices, error: devicesError } = await supabase
      .from('devices')
      .select('*')
      .like('location', '%Lusaka%');

    console.log('📊 Devices fetched:', devices?.length || 0);
    console.log('❌ Devices error:', devicesError);

    if (devicesError) throw devicesError;
    if (!devices || devices.length === 0) {
      console.warn('⚠️ No devices found!');
      return [];
    }

    // ... rest of function
    
    console.log('✅ Sensors data prepared:', sensorsData.length);
    return sensorsData;
  } catch (error) {
    console.error('❌ Error fetching sensors:', error);
    return [];
  }
}
```

---

## Step 4: Add Debug Component

Create `smart-grid-react/src/components/SensorMapDebug.tsx`:

```typescript
import React, { useEffect, useState } from 'react';
import { fetchAllSensors } from '../services/sensorService';

export function SensorMapDebug() {
  const [sensors, setSensors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadSensors = async () => {
      try {
        console.log('🚀 Starting sensor fetch...');
        const data = await fetchAllSensors();
        console.log('📦 Received sensors:', data);
        setSensors(data);
      } catch (err) {
        console.error('💥 Error:', err);
        setError(String(err));
      } finally {
        setLoading(false);
      }
    };

    loadSensors();
  }, []);

  return (
    <div style={{ padding: '2rem', background: '#f5f5f5', borderRadius: '8px' }}>
      <h2>🔍 Sensor Map Debug</h2>
      
      <div style={{ marginBottom: '1rem' }}>
        <strong>Status:</strong> {loading ? '⏳ Loading...' : '✅ Done'}
      </div>

      {error && (
        <div style={{ color: 'red', marginBottom: '1rem' }}>
          <strong>❌ Error:</strong> {error}
        </div>
      )}

      <div style={{ marginBottom: '1rem' }}>
        <strong>Sensors Found:</strong> {sensors.length}
      </div>

      {sensors.length > 0 && (
        <div>
          <h3>Sample Sensor:</h3>
          <pre style={{ background: 'white', padding: '1rem', borderRadius: '4px' }}>
            {JSON.stringify(sensors[0], null, 2)}
          </pre>
        </div>
      )}

      {sensors.length > 0 && (
        <div>
          <h3>All Sensors:</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#ddd' }}>
                <th style={{ padding: '8px', textAlign: 'left' }}>Name</th>
                <th style={{ padding: '8px', textAlign: 'left' }}>Area</th>
                <th style={{ padding: '8px', textAlign: 'left' }}>Lat</th>
                <th style={{ padding: '8px', textAlign: 'left' }}>Lng</th>
                <th style={{ padding: '8px', textAlign: 'left' }}>Power</th>
              </tr>
            </thead>
            <tbody>
              {sensors.map((sensor, idx) => (
                <tr key={idx} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '8px' }}>{sensor.name}</td>
                  <td style={{ padding: '8px' }}>{sensor.area}</td>
                  <td style={{ padding: '8px' }}>{sensor.latitude}</td>
                  <td style={{ padding: '8px' }}>{sensor.longitude}</td>
                  <td style={{ padding: '8px' }}>{sensor.currentPower}W</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
```

Use it in your dashboard:
```typescript
import { SensorMapDebug } from '../components/SensorMapDebug';

// In your component
<SensorMapDebug />
```

---

## Step 5: Check Browser Console

1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for:
   - ✅ "🚀 Starting sensor fetch..."
   - ✅ "📊 Devices fetched: 22"
   - ✅ "✅ Sensors data prepared: 22"

If you see errors, note them down.

---

## Step 6: Verify Component Integration

Make sure your dashboard component looks like this:

```typescript
import React, { useState, useEffect } from 'react';
import { SensorMap } from '../components/SensorMap';
import { fetchAllSensors } from '../services/sensorService';

export function Dashboard() {
  const [sensors, setSensors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSensors = async () => {
      console.log('📍 Dashboard: Loading sensors...');
      const data = await fetchAllSensors();
      console.log('📍 Dashboard: Received', data.length, 'sensors');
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

## Common Issues & Solutions

### Issue 1: "No devices found!"
**Cause:** RLS policies blocking access
**Solution:** Run the RLS fix SQL above

### Issue 2: "Error: PGRST116 - The result contains 0 rows"
**Cause:** Using `.single()` when no data exists
**Solution:** The service already handles this, but check if data exists first

### Issue 3: Map shows but no markers
**Cause:** Sensors array is empty
**Solution:** Check browser console for fetch errors

### Issue 4: "Cannot read property 'setView' of null"
**Cause:** Map container not found
**Solution:** Ensure `<div id="sensor-map-container">` exists in your component

### Issue 5: Map shows but looks broken
**Cause:** Leaflet CSS not imported
**Solution:** Add to your component:
```typescript
import 'leaflet/dist/leaflet.css';
```

---

## Quick Diagnostic Checklist

- [ ] Data exists in database (22 devices, 528 readings)
- [ ] RLS policies allow access
- [ ] Browser console shows no errors
- [ ] Sensors array has data
- [ ] Map container exists in DOM
- [ ] Leaflet CSS is imported
- [ ] Component receives sensor data
- [ ] Markers render on map

---

## If Still Not Working

1. **Check Supabase connection:**
   ```typescript
   import { supabase } from '../lib/supabaseClient';
   
   const { data, error } = await supabase.from('devices').select('*').limit(1);
   console.log('Connection test:', data, error);
   ```

2. **Check if you're authenticated:**
   ```typescript
   const { data: { user } } = await supabase.auth.getUser();
   console.log('Current user:', user);
   ```

3. **Test with mock data:**
   ```typescript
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
       status: 'online',
       lastUpdate: new Date().toLocaleTimeString(),
     }
   ];
   
   return <SensorMap sensors={mockSensors} />;
   ```

---

## Next Steps

1. Run the diagnostic SQL
2. Check browser console
3. Fix RLS policies if needed
4. Verify data is fetched
5. Test with mock data if needed
6. Report any errors

