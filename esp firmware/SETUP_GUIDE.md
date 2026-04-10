# ESP32 Energy Monitor + Mobile App Setup Guide

Complete setup guide for the ESP32 Energy Monitor with React Native mobile app.

## System Overview

```
┌─────────────────────────────────────────────────────────┐
│              Mobile App (React Native)                   │
│  - Live dashboard with real-time data                   │
│  - Historical charts (hourly/daily)                     │
│  - Notifications & energy tips                          │
│  - Settings & configuration                             │
└─────────────────────────────────────────────────────────┘
         │ WebSocket (live) + REST API (history)
         ▼
┌─────────────────────────────────────────────────────────┐
│           ESP32 Energy Monitor Device                    │
│  - PZEM-004T sensor reading                             │
│  - WebSocket server (real-time)                         │
│  - REST API (historical data)                           │
│  - OLED display                                         │
│  - Background cloud sync (transparent)                  │
└─────────────────────────────────────────────────────────┘
         │ HTTP POST (background sync)
         ▼
┌─────────────────────────────────────────────────────────┐
│              Supabase (Cloud Database)                   │
│  - energy_readings table                                │
│  - Automatic data backup                                │
│  - (Optional - for future remote access)                │
└─────────────────────────────────────────────────────────┘
```

## Part 1: ESP32 Hardware Setup

### Required Hardware
- Heltec WiFi LoRa 32 V4 board
- PZEM-004T energy sensor
- Power supply (5V USB or battery)
- Jumper wires

### Wiring Connections

```
ESP32 Pin    →    PZEM-004T Pin
─────────────────────────────────
GPIO45       →    TX (PZEM)
GPIO46       →    RX (PZEM)
5V           →    VCC
GND          →    GND
```

### OLED Display
- Built-in on Heltec board (no wiring needed)
- GPIO17: OLED_SDA
- GPIO18: OLED_SCL
- GPIO21: OLED_RST

## Part 2: ESP32 Firmware Setup

### 1. Install PlatformIO
```bash
# Install PlatformIO CLI
pip install platformio

# Or use VS Code extension
# Search for "PlatformIO IDE" in VS Code extensions
```

### 2. Build and Upload Firmware
```bash
# Navigate to project directory
cd /path/to/esp32-energy-monitor

# Build firmware
pio run

# Upload to ESP32 (connect via USB)
pio run --target upload

# Monitor serial output
pio device monitor
```

### 3. First Boot - Save Credentials

On first boot, the ESP32 will display credentials on:
- Serial console (115200 baud)
- OLED display (for 5 seconds)

**Save these credentials:**
```
=== CREDENTIALS ===
API user:     admin
API password: [random 12-char password]
WS token:     [random 16-char token]
AP password:  [random 8-char password]
===================
```

### 4. WiFi Configuration

**Option A: Via Web Portal (if no WiFi configured)**
1. ESP32 creates AP: `EnergyMonitor-XXXXXX`
2. Connect to AP with password from credentials
3. Open browser: `http://192.168.4.1/setup`
4. Enter your WiFi SSID and password
5. Enter API token (from credentials)
6. Device will reboot and connect to WiFi

**Option B: Via Serial Console**
1. Connect via USB
2. Open serial monitor (115200 baud)
3. Send WiFi credentials via WebSocket command

### 5. Find ESP32 IP Address

After connecting to WiFi:
- Check serial console for IP address
- Check your router's DHCP client list
- Look for device named "EnergyMonitor-Pro"

**Example:** `192.168.1.100`

## Part 3: Supabase Setup (Optional - for Cloud Sync)

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Create new project
3. Note your project URL and anon key

### 2. Create Database Table

Run this SQL in Supabase SQL Editor:

```sql
-- Create energy readings table
CREATE TABLE energy_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  device_id TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  voltage FLOAT,
  current FLOAT,
  power FLOAT,
  energy FLOAT,
  power_factor FLOAT,
  frequency FLOAT,
  battery_voltage FLOAT,
  cost FLOAT,
  valid BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for efficient queries
CREATE INDEX idx_energy_readings_device_timestamp 
ON energy_readings(device_id, timestamp DESC);

-- Create index for time-based queries
CREATE INDEX idx_energy_readings_timestamp 
ON energy_readings(timestamp DESC);
```

### 3. Configure ESP32 Cloud Sync

Send POST request to ESP32:

```bash
curl -X POST http://192.168.1.100/api/config \
  -H "Content-Type: application/json" \
  -H "X-API-Token: YOUR_WS_TOKEN" \
  -d '{
    "supabaseUrl": "https://xxxxx.supabase.co",
    "supabaseAnonKey": "your-anon-key-here",
    "cloudSyncEnabled": true,
    "cloudSyncInterval": 15
  }'
```

Or use the mobile app Settings screen (coming soon).

## Part 4: Mobile App Setup

### 1. Install Dependencies

```bash
cd zesco-home-app
npm install
```

### 2. Start Development Server

```bash
# Start Expo dev server
npm start

# Or run directly on device
npm run ios      # iOS
npm run android  # Android
```

### 3. Connect to ESP32

1. Open the app
2. Go to **Settings** tab
3. Enter ESP32 IP address (e.g., `192.168.1.100`)
4. Enter WebSocket token (from ESP32 credentials)
5. Tap **Connect**

### 4. Verify Connection

- Dashboard should show "Connected" status
- Real-time data should update every second
- Historical charts should load data

## Part 5: Testing the System

### Test Live Data
1. Open mobile app Dashboard
2. Verify voltage, current, power readings update in real-time
3. Turn on/off appliances and watch power change

### Test Historical Data
1. Let system run for a few hours
2. Go to History tab
3. Select "Day" view
4. Verify hourly data points appear

### Test Cloud Sync (if configured)
1. Trigger manual sync:
```bash
curl -X POST http://192.168.1.100/api/sync \
  -H "X-API-Token: YOUR_WS_TOKEN"
```

2. Check Supabase dashboard
3. Verify new row in `energy_readings` table

### Test Notifications
1. Go to Notifications tab
2. Verify utility notifications appear
3. Test high power alert by exceeding threshold

## API Endpoints Reference

### WebSocket (Real-time)
```
ws://192.168.1.100/ws

Commands:
- auth:<token>           # Authenticate
- get                    # Request current data
- price:0.15             # Update price
- maxpow:2200            # Update max power
- name:MyMonitor         # Update device name
```

### REST API (Historical & Config)

**Get Current Data**
```
GET /api/energy
Headers: X-API-Token: <token>

Response:
{
  "current_power_w": 992.3,
  "total_energy_kwh": 145.678,
  "voltage_v": 120.5,
  "current_a": 8.234,
  "timestamp_unix": 1234567890
}
```

**Get Hourly History**
```
GET /api/history/hourly?start_date=<unix>&end_date=<unix>&limit=24
Headers: X-API-Token: <token>

Response:
[
  {
    "timestamp": 1234567890,
    "energy_kwh": 1.234,
    "cost": 0.185
  },
  ...
]
```

**Get Daily History**
```
GET /api/history/daily?start_date=<unix>&end_date=<unix>&limit=30
Headers: X-API-Token: <token>
```

**Update Configuration**
```
POST /api/config
Headers: 
  Content-Type: application/json
  X-API-Token: <token>

Body:
{
  "price": 0.15,
  "maxPower": 2200,
  "deviceName": "MyMonitor",
  "cloudSyncEnabled": true,
  "cloudSyncInterval": 15
}
```

**Trigger Manual Sync**
```
POST /api/sync
Headers: X-API-Token: <token>
```

## Troubleshooting

### ESP32 Won't Connect to WiFi
- Check SSID and password are correct
- Ensure 2.4GHz WiFi (ESP32 doesn't support 5GHz)
- Check router allows new devices
- Try resetting ESP32 and reconfiguring

### Mobile App Can't Connect
- Ensure phone and ESP32 on same WiFi network
- Verify ESP32 IP address is correct
- Check WebSocket token matches
- Ping ESP32: `ping 192.168.1.100`
- Try accessing web dashboard: `http://192.168.1.100`

### No Historical Data
- Wait at least 1 hour for first hourly record
- Check ESP32 serial console for errors
- Verify LittleFS is mounted
- Check available storage: should have > 50KB free

### Cloud Sync Not Working
- Verify Supabase URL and key are correct
- Check ESP32 has internet access
- Look for sync errors in serial console
- Verify Supabase table exists and has correct schema
- Check Supabase API logs for errors

### High Power Consumption
- Disable LoRa if not used (saves ~100mA)
- Reduce OLED brightness
- Increase WebSocket interval
- Use deep sleep mode (advanced)

## Security Notes

1. **Change Default Credentials**: The auto-generated passwords are secure, but you can change them via API
2. **Network Security**: ESP32 should be on trusted WiFi network only
3. **API Token**: Keep WebSocket token secret - it grants full access
4. **Supabase Keys**: Use anon key (not service role key) for ESP32
5. **HTTPS**: Consider adding reverse proxy with SSL for production

## Next Steps

1. **Add More Sensors**: Connect multiple PZEM sensors for circuit-level monitoring
2. **LoRa Gateway**: Set up LoRa receiver for remote monitoring
3. **Automation**: Add Home Assistant integration
4. **Alerts**: Configure email/SMS notifications via Supabase functions
5. **Analytics**: Build custom dashboards in Supabase
6. **Remote Access**: Set up VPN or Cloudflare Tunnel for remote access

## Support

- ESP32 Firmware Issues: Check serial console logs
- Mobile App Issues: Check React Native debugger
- Supabase Issues: Check Supabase dashboard logs
- Hardware Issues: Verify wiring and power supply

## License

MIT License - See LICENSE file for details
