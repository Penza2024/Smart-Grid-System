# Quick Start: Simulate Sensor Data for Lusaka

## 🎯 Goal
Send realistic smart meter readings from 8 Lusaka residential areas every 15 minutes to populate your dashboard with data.

## 📋 Prerequisites

- ✅ Supabase project configured (you have this)
- ✅ ChirpStack instance running (local or cloud)
- ✅ Postman installed
- ✅ Your app running at http://localhost:5174/

## 🚀 Quick Start (5 minutes)

### Step 1: Set Up ChirpStack Devices (2 min)

In ChirpStack Admin (http://localhost:8080):

1. **Create Organization**: `Lusaka Smart Grid`
2. **Create Application**: `residential_meters`
3. **Create 8 Devices** - Copy this list and create each one:

```
meter_kabulonga_001     (DevEUI: 0080000000000001)
meter_libala_001        (DevEUI: 0080000000000002)
meter_woodlands_001     (DevEUI: 0080000000000003)
meter_rhodes_park_001   (DevEUI: 0080000000000004)
meter_avondale_001      (DevEUI: 0080000000000005)
meter_lusaka_west_001   (DevEUI: 0080000000000006)
meter_munali_001        (DevEUI: 0080000000000007)
meter_garden_city_001   (DevEUI: 0080000000000008)
```

**Quick tip**: Use this SQL in ChirpStack to bulk insert:
```sql
-- Run in ChirpStack PostgreSQL
INSERT INTO device (application_id, name, device_eui, device_class, auth_method)
VALUES 
  (1, 'meter_kabulonga_001', E'\\x0080000000000001', 'A', 'otaa'),
  (1, 'meter_libala_001', E'\\x0080000000000002', 'A', 'otaa'),
  -- ... etc
```

### Step 2: Use Postman for Testing (2 min)

**Option A: Manual Single Reading**

1. Open Postman
2. Create new request:
   - Method: `POST`
   - URL: `http://localhost:8080/api/devices/meter_kabulonga_001/queue`
   - Headers: `Content-Type: application/json`
   - Body (raw JSON):
```json
{
  "fPort": 10,
  "data": "W3sidm9sdGFnZSI6IDIzMiwgImN1cnJlbnQiOiA4LCAicG93ZXIiOiAxODU2LCAiZW5lcmd5IjogMC4xMjQsICJiYXR0ZXJ5IjogOTV9XQ=="
}
```

3. Click **Send**
4. Should get `200 OK`
5. Check your dashboard - new reading should appear!

**Option B: Import Postman Collection (Recommended)**

1. In Postman: **File** → **Import**
2. Select `POSTMAN_SENSOR_SIMULATION.json` from your project
3. Collection imports with 8 pre-configured device endpoints
4. Select a request (e.g., "Kabulonga - Send Reading")
5. Click **Send**
6. Check dashboard

### Step 3: Automate with Node.js (1 min)

For continuous data generation:

```bash
# Install dependencies
npm install axios

# Start simulator (sends readings every 15 minutes)
node sensor-simulator.js

# Or change interval (send every 5 minutes):
SEND_INTERVAL=300000 node sensor-simulator.js

# Or different endpoint:
CHIRPSTACK_URL=http://your-server:8080 node sensor-simulator.js
```

## 📊 Verify Data Flow

### 1. Check ChirpStack
- Go to **Devices** 
- Click on a device (e.g., "meter_kabulonga_001")
- Go to **Frames** tab
- Should see recent "Uplink frames" with timestamps

### 2. Check Supabase
Run this query in Supabase SQL Editor:
```sql
SELECT 
  device_id,
  voltage,
  current,
  power,
  energy,
  battery_level,
  recorded_at
FROM public.readings
WHERE recorded_at > NOW() - INTERVAL '1 hour'
ORDER BY recorded_at DESC
LIMIT 20;
```

### 3. Check Your Dashboard
- Go to http://localhost:5174/
- **Map tab**: Should show 8 device markers in Lusaka
- **Analytics tab**: Should show device stats
- **Charts tab**: Should show energy data from readings

## 🔧 Adjust Intervals

Once data is flowing, adjust based on quality:

### Increase Frequency (More Data Points)
- Better for analyzing trends
- More database load
```bash
# Send every 5 minutes instead of 15
SEND_INTERVAL=300000 node sensor-simulator.js
```

### Decrease Frequency (Less Data)
- Saves database space
- Less granular data
```bash
# Send every 30 minutes instead of 15
SEND_INTERVAL=1800000 node sensor-simulator.js
```

### Production Schedule
Typical production scenarios:

| Scenario | Interval | Reason |
|----------|----------|--------|
| Demo/Testing | 5 minutes | Quick feedback |
| Development | 15 minutes | Balance |
| Production | 30-60 minutes | Real meter intervals |
| Analytics | 1-4 hours | Aggregate analysis |

## 📈 Expected Data Output

Each reading includes:

```json
{
  "voltage": 220-240,        // Volts (nominal 230V)
  "current": 5-15,           // Amps
  "power": 1100-3300,        // Watts (V × I)
  "energy": 0.1-0.5,         // kWh (per 15 min period)
  "battery": 90-100,         // Battery percentage
  "latitude": -17.xxxx,      // Lusaka coordinates
  "longitude": 25.xxxx,      // Lusaka coordinates
  "timestamp": "2025-11-19T14:30:00Z"
}
```

## 🐛 Troubleshooting

### Postman sends but dashboard doesn't update
1. Check browser console for errors
2. Verify Supabase RLS policies allow public read
3. Check Edge Function logs in Supabase
4. Manually query `SELECT COUNT(*) FROM readings;` in Supabase

### Device not showing on map
1. Ensure device has `latitude` and `longitude` fields
2. Verify coordinates are in Lusaka (≈-17.8, 25.2)
3. Check device is in `devices` table in Supabase

### Data appears in Supabase but not dashboard
1. Clear browser cache (Cmd+Shift+Delete)
2. Refresh page (F5)
3. Check dashboard is querying latest readings
4. Verify `get_latest_readings_with_coords()` RPC returns data

### ChirpStack API returns 404
1. Check device name exists exactly as created
2. Verify application ID is correct
3. Ensure device is in the right application

## 📚 Next Steps

1. ✅ Set up ChirpStack devices
2. ✅ Send first test reading via Postman
3. ✅ Verify data in dashboard
4. ✅ Run simulator for 1 hour
5. ✅ Evaluate data quality
6. ✅ Adjust interval if needed
7. ✅ Deploy to production

## 💾 Files Created

- `CHIRPSTACK_SIMULATION_GUIDE.md` - Detailed setup guide
- `POSTMAN_SENSOR_SIMULATION.json` - Postman collection
- `sensor-simulator.js` - Node.js automation script

---

**Ready to start?** Begin with Step 1 above! 🚀
