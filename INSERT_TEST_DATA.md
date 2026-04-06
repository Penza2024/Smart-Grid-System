# 📊 Insert Test Data

Now that mock data is removed, you need to insert real data into the database. Here are several ways to do it.

## Quick Test (Single Reading)

Insert one reading to test:

```bash
curl -X POST http://localhost:3001/raw_readings \
  -H "Content-Type: application/json" \
  -d '{
    "device_id": "550e8400-e29b-41d4-a716-446655440000",
    "voltage": 230.5,
    "current": 5.2,
    "power_w": 1196,
    "energy_kwh": 24.5,
    "power_factor": 0.98,
    "frequency": 50.0
  }'
```

## Bulk Insert (Multiple Readings)

Insert multiple readings at once:

```bash
# Create a file: test_data.json
cat > test_data.json << 'EOF'
[
  {
    "device_id": "550e8400-e29b-41d4-a716-446655440000",
    "voltage": 230.5,
    "current": 5.2,
    "power_w": 1196,
    "energy_kwh": 24.5,
    "power_factor": 0.98,
    "frequency": 50.0,
    "timestamp": "2026-03-27T10:00:00Z"
  },
  {
    "device_id": "550e8400-e29b-41d4-a716-446655440000",
    "voltage": 231.2,
    "current": 5.1,
    "power_w": 1180,
    "energy_kwh": 24.6,
    "power_factor": 0.98,
    "frequency": 50.0,
    "timestamp": "2026-03-27T11:00:00Z"
  }
]
EOF

# Insert all readings
for row in $(cat test_data.json | jq -r '.[] | @base64'); do
  curl -X POST http://localhost:3001/raw_readings \
    -H "Content-Type: application/json" \
    -d "$(echo $row | base64 --decode)"
done
```

## Using Node Script

Create a simple Node script to generate and insert data:

```javascript
// insert_test_data.js
const API_URL = 'http://localhost:3001';

async function insertTestData() {
  const deviceId = '550e8400-e29b-41d4-a716-446655440000';
  
  // Generate 24 hours of test data
  for (let i = 0; i < 24; i++) {
    const timestamp = new Date();
    timestamp.setHours(timestamp.getHours() - (24 - i));
    
    const hour = timestamp.getHours();
    let power = 1000; // Base power
    
    // Simulate peak hours
    if ((hour >= 6 && hour <= 8) || (hour >= 18 && hour <= 22)) {
      power = 2000 + Math.random() * 500;
    } else if (hour >= 23 || hour <= 5) {
      power = 500 + Math.random() * 200;
    } else {
      power = 1200 + Math.random() * 400;
    }
    
    const voltage = 230 + (Math.random() - 0.5) * 5;
    const current = power / voltage;
    
    const reading = {
      device_id: deviceId,
      voltage: Math.round(voltage * 100) / 100,
      current: Math.round(current * 100) / 100,
      power_w: Math.round(power),
      energy_kwh: Math.round(power / 1000 * 100) / 100,
      power_factor: 0.98,
      frequency: 50.0,
      timestamp: timestamp.toISOString()
    };
    
    try {
      const response = await fetch(`${API_URL}/raw_readings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reading)
      });
      
      if (response.ok) {
        console.log(`✓ Inserted reading for ${timestamp.toLocaleString()}`);
      } else {
        console.error(`✗ Failed to insert: ${response.status}`);
      }
    } catch (error) {
      console.error(`✗ Error: ${error.message}`);
    }
  }
}

insertTestData();
```

Run it:
```bash
node insert_test_data.js
```

## Using Existing Scripts

If you have existing data insertion scripts:

```bash
# Check what scripts exist
ls -la insert*.js

# Run one
node insert-lusaka-data.js
node insert-week-data.js
node insert-lusaka-final.js
```

## Using Database Directly

Connect to PostgreSQL and insert data:

```bash
psql -h localhost -U postgres -d postgres
```

Then run SQL:

```sql
-- Insert a device first
INSERT INTO public.devices (user_id, name, device_eui, location, latitude, longitude)
SELECT id, 'Test Meter', 'TEST-001', 'Test Location', -15.3875, 28.3228
FROM public.users
WHERE email = 'admin@smartgrid.local'
ON CONFLICT DO NOTHING;

-- Insert readings
INSERT INTO public.raw_readings (device_id, voltage, current, power_w, energy_kwh, power_factor, frequency)
SELECT id, 230.5, 5.2, 1196, 24.5, 0.98, 50.0
FROM public.devices
WHERE name = 'Test Meter'
ON CONFLICT DO NOTHING;
```

## Verify Data Was Inserted

```bash
# Check devices
curl http://localhost:3001/devices

# Check readings
curl http://localhost:3001/raw_readings

# Check specific device
curl "http://localhost:3001/raw_readings?device_id=eq.550e8400-e29b-41d4-a716-446655440000"

# Count readings
curl "http://localhost:3001/raw_readings?select=count()" -H "Accept: application/vnd.pgrst.object+json"
```

## View in Application

1. Restart app: `npm run dev`
2. Open: http://localhost:5173
3. Go to "Charts" tab
4. Select time range
5. Should see your data!

## Sample Data Patterns

### Realistic Power Consumption
```javascript
// Peak hours (morning/evening)
if ((hour >= 6 && hour <= 8) || (hour >= 18 && hour <= 22)) {
  power = 2500 + Math.random() * 1000; // 2.5-3.5 kW
}
// Off-peak (night)
else if (hour >= 23 || hour <= 5) {
  power = 500 + Math.random() * 500; // 0.5-1 kW
}
// Normal hours
else {
  power = 1500 + Math.random() * 1000; // 1.5-2.5 kW
}
```

### Voltage Variations
```javascript
// Normal: 220-240V
voltage = 230 + (Math.random() - 0.5) * 20; // ±10V variation
```

### Current Calculation
```javascript
// Ohm's law: I = P / V
current = power / voltage;
```

## Troubleshooting

### "Device not found" error
- Make sure device exists: `curl http://localhost:3001/devices`
- Insert device first if needed

### "Invalid timestamp" error
- Use ISO 8601 format: `2026-03-27T10:00:00Z`
- Or omit timestamp to use current time

### "Connection refused"
- Check if API is running: `docker-compose ps`
- Start if needed: `docker-compose up -d`

### Data not showing in app
- Refresh browser (Cmd+R or Ctrl+R)
- Check browser console for errors (F12)
- Verify data exists: `curl http://localhost:3001/raw_readings`

## Next Steps

1. ✅ Insert test data using one of the methods above
2. ✅ Verify data exists: `curl http://localhost:3001/raw_readings`
3. ✅ Restart app: `npm run dev`
4. ✅ Open http://localhost:5173
5. ✅ View data in Charts and Analytics tabs

---

**Ready?** Pick a method above and insert some data!
