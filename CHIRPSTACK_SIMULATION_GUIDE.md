# ChirpStack Data Simulation Guide - Lusaka Residential Areas

This guide helps you simulate realistic smart meter data for Lusaka residential areas using ChirpStack, with 15-minute intervals per sensor.

## Architecture Overview

```
Simulated Sensors (Postman)
        ↓
ChirpStack LoRaWAN Server
        ↓
Edge Function (Supabase)
        ↓
PostgreSQL Database
        ↓
React Dashboard (Your App)
```

## Part 1: ChirpStack Setup

### 1.1 Create Organization & Application in ChirpStack

1. **Access ChirpStack Admin Dashboard**
   - Go to: `http://localhost:8080` (or your ChirpStack instance)
   - Login with default credentials (admin/admin)

2. **Create Organization**
   - Click "Organizations" → "Create"
   - Name: `Lusaka Smart Grid`
   - Display Name: `Lusaka Smart Grid`
   - Click "Create"

3. **Create Application**
   - Go to `Lusaka Smart Grid` organization
   - Click "Applications" → "Create"
   - Name: `residential_meters`
   - Display Name: `Residential Smart Meters`
   - Select Service Profile: `Default`
   - Click "Create"

### 1.2 Create Gateway (Simulator)

1. In ChirpStack, go to **Gateways** → **Create**
2. Fill in:
   - Gateway ID: `lusaka-gateway-001`
   - Name: `Lusaka Test Gateway`
   - Description: `Simulated gateway for testing`
   - Set location to Lusaka (coordinates: -17.8252° S, 25.2637° E)
   - Enable: "Stats enabled"
3. Click "Create"

### 1.3 Configure Device Profile

1. Go to **Device Profiles** → **Create**
2. Fill in:
   - Name: `smart_meter_profile`
   - LoRaWAN Version: `1.0.3`
   - Regional Parameters: `EU868` or `AU915` (depends on your region)
   - MAC Version: `1.0.3`
   - Rx Window: `RX1`
3. In "Join (OTAA) settings":
   - Rx1 Delay: 1
   - Rx1 Data Rate Offset: 0
   - Rx2 Data Rate: 0
   - Rx2 Frequency: 869525000
4. Click "Create"

## Part 2: Create Devices in ChirpStack

### Lusaka Residential Areas (with coordinates)

Create these devices in ChirpStack. Each represents a residential area:

| Device Name | Area | Latitude | Longitude | DevEUI |
|-----------|------|----------|-----------|---------|
| meter_kabulonga_001 | Kabulonga | -17.7845 | 25.2815 | 0080000000000001 |
| meter_libala_001 | Libala | -17.8521 | 25.2940 | 0080000000000002 |
| meter_woodlands_001 | Woodlands | -17.8156 | 25.3012 | 0080000000000003 |
| meter_rhodes_park_001 | Rhodes Park | -17.8423 | 25.3245 | 0080000000000004 |
| meter_avondale_001 | Avondale | -17.7923 | 25.2563 | 0080000000000005 |
| meter_lusaka_west_001 | Lusaka West | -17.8634 | 25.1892 | 0080000000000006 |
| meter_munali_001 | Munali | -17.9156 | 25.2834 | 0080000000000007 |
| meter_garden_city_001 | Garden City | -17.7834 | 25.3156 | 0080000000000008 |

### Creating Devices in ChirpStack

For each device above:

1. Go to **Applications** → **residential_meters** → **Devices** → **Create**
2. Fill in:
   - Device Name: (from table above)
   - Device EUI: (from table above)
   - Application Key (AppKey): `0102030405060708090a0b0c0d0e0f00`
   - Keep other defaults
3. Click "Create"
4. Note the generated Device Address, Network Session Key, and App Session Key
5. Save these credentials for Postman

## Part 3: Postman Setup for Data Simulation

### 3.1 Import Collection

1. Download the Postman collection: `POSTMAN_SENSOR_SIMULATION.json` (see below)
2. In Postman, click **Import** → Select the JSON file
3. The collection will have all 8 devices pre-configured

### 3.2 Environment Variables Setup

In Postman, create a new environment `Lusaka Smart Grid`:

| Variable | Value | Example |
|----------|-------|---------|
| `chirpstack_url` | Your ChirpStack server URL | `http://localhost:8080` |
| `chirpstack_api_key` | ChirpStack API Key | (get from ChirpStack admin) |
| `application_id` | Application ID from ChirpStack | `1` |
| `gateway_id` | Gateway ID | `lusaka-gateway-001` |
| `postman_interval` | Interval in ms (15 min = 900000) | `900000` |

### 3.3 Get ChirpStack API Key

1. In ChirpStack Admin → **API Keys**
2. Click **Create**
3. Copy the API key
4. Paste into Postman environment variable

## Part 4: Sensor Data Simulation Script

The data should simulate realistic smart meter readings for residential areas:

```json
{
  "fPort": 10,
  "data": {
    "voltage": 220-240,      // Volts
    "current": 5-15,         // Amps
    "power": 1100-3300,      // Watts
    "energy": 0.1-0.5,       // kWh (per 15 min period)
    "battery": 90-100,       // Battery %
    "timestamp": "ISO8601"
  }
}
```

## Part 5: Running the Simulation

### Option A: Manual Testing (Postman)

1. Open Postman collection
2. Select a device (e.g., "Kabulonga - Send Reading")
3. Click **Send**
4. Check response: Should see 200 OK
5. Check ChirpStack: Device should show last activity timestamp
6. Check Dashboard: New reading should appear on map/charts

### Option B: Automated Simulation (Postman Runner)

1. Open Postman
2. Click **Runner** (or Cmd+Option+R)
3. Select collection: `Lusaka Smart Grid Simulation`
4. Iterations: `1`
5. Delay: `900000ms` (15 minutes)
6. Click **Run**
7. Let it run for data collection

### Option C: Automated with Node.js Script (Recommended)

See `sensor-simulator.js` for a full automation script that:
- Sends readings every 15 minutes
- Varies voltage/current realistically
- Handles ChirpStack API automatically
- Logs all data

```bash
npm install
node sensor-simulator.js
```

## Part 6: Data Flow Verification

### Check 1: Data in ChirpStack
1. Go to ChirpStack → Devices
2. Click on a device (e.g., "meter_kabulonga_001")
3. Go to **Frames** tab
4. Should see "Uplink frames" with timestamps and data

### Check 2: Data in Supabase
```sql
-- Check readings table
SELECT * FROM public.readings 
WHERE recorded_at > NOW() - INTERVAL '1 hour'
ORDER BY recorded_at DESC
LIMIT 10;
```

### Check 3: Data in Dashboard
1. Open your app: `http://localhost:5174/`
2. Go to **Map** tab
3. Should see 8 device markers in Lusaka
4. Click a marker → Device details should show latest reading
5. Go to **Charts** tab
6. Should see energy data from the last hour

## Part 7: Adjusting Intervals

Once satisfied with 15-minute intervals:

### Increase Frequency (More Data Points)
- Postman: Change `postman_interval` to `300000` (5 minutes)
- Node.js: Adjust `SEND_INTERVAL` in `sensor-simulator.js`
- ChirpStack: No changes needed

### Decrease Frequency (Less Data)
- Postman: Change `postman_interval` to `1800000` (30 minutes)
- Node.js: Adjust `SEND_INTERVAL` in `sensor-simulator.js`

## Part 8: Real Data Tweaks

To simulate realistic Lusaka grid patterns:

### Morning Peak (6-9 AM)
- Voltage: 215-225V (slightly lower during peak)
- Current: 10-15A
- Power: 2200-3300W

### Afternoon (9 AM - 5 PM)
- Voltage: 220-235V (stable)
- Current: 5-10A
- Power: 1100-2200W

### Evening Peak (5-8 PM)
- Voltage: 210-220V (load shedding effects)
- Current: 12-15A
- Power: 2640-3300W

### Night (8 PM - 6 AM)
- Voltage: 225-240V (lower load)
- Current: 3-5A
- Power: 660-1100W

## Troubleshooting

### Issue: ChirpStack returns 404
- Verify device EUI is correct
- Check device exists in ChirpStack
- Restart ChirpStack service

### Issue: Data not appearing in dashboard
- Check Supabase RLS policies (should allow public read)
- Verify Edge Function is enabled
- Check browser console for errors

### Issue: Readings have wrong coordinates
- Update device latitude/longitude in ChirpStack
- Device details page should match

### Issue: Timestamp is incorrect
- Ensure all servers use UTC
- Check browser timezone settings

## Next Steps

1. ✅ Create devices in ChirpStack
2. ✅ Set up Postman collection
3. ✅ Send first test reading
4. ✅ Verify data appears in dashboard
5. ✅ Run automated simulation for 1 hour
6. ✅ Adjust intervals based on data quality
7. ✅ Deploy to production (set to realistic intervals)

---

**Need help?** Check the included:
- `POSTMAN_SENSOR_SIMULATION.json` - Postman collection
- `sensor-simulator.js` - Node.js automation script
- `CHIRPSTACK_DEVICE_SETUP.sql` - SQL for direct database setup
