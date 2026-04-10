# ESP32 Live Data Integration Guide

## Overview

The consumer app now connects directly to the ESP32 device for real-time live data, while historical data is fetched from the database. This provides:

- Real-time readings updated every 2 seconds
- No database lag for current power consumption
- Direct device-to-app communication
- Historical analysis from database

## Architecture

```
┌─────────────┐     HTTP/WiFi      ┌──────────────────┐
│   ESP32     │ ←─────────────────→ │  Consumer App    │
│  (PZEM-004T)│     Live Data       │  (React)         │
└─────────────┘                     └──────────────────┘
      │                                      │
      │ LoRaWAN                             │ REST API
      ↓                                      ↓
┌─────────────┐                     ┌──────────────────┐
│ ChirpStack  │ ──────────────────→ │   PostgreSQL     │
│  Gateway    │   Store Historical  │   (Supabase)     │
└─────────────┘                     └──────────────────┘
```

## Setup Steps

### 1. Flash ESP32 with HTTP Server Firmware

Use the new firmware file: `firmware/esp32_energy_monitor_with_http.ino`

This firmware includes:
- WiFi connection
- HTTP server with CORS support
- Live data API endpoints
- LoRaWAN uplink (for historical storage)

#### Configure WiFi Credentials

Edit the firmware file and update:

```cpp
#define WIFI_SSID "YourWiFiSSID"
#define WIFI_PASSWORD "YourWiFiPassword"
```

#### Flash to ESP32

```bash
# Using Arduino IDE or PlatformIO
# 1. Open esp32_energy_monitor_with_http.ino
# 2. Select board: Heltec WiFi LoRa 32(V3)
# 3. Upload
```

### 2. Find ESP32 IP Address

After flashing, the ESP32 will:
1. Connect to WiFi
2. Display IP address on OLED screen
3. Print IP address to Serial Monitor

Example: `192.168.1.100`

### 3. Test ESP32 HTTP Server

Test the endpoints:

```bash
# Get live data
curl http://192.168.1.100/api/live

# Expected response:
{
  "voltage": 230.5,
  "current": 2.34,
  "power": 539,
  "energy": 12.456,
  "pf": 0.98,
  "frequency": 50.0,
  "battery": 100,
  "timestamp": 123456,
  "device_id": "AABBCCDDEEFF"
}

# Get device status
curl http://192.168.1.100/api/status

# Expected response:
{
  "device_id": "AABBCCDDEEFF",
  "wifi_connected": true,
  "lorawan_joined": true,
  "uptime": 3600,
  "ip_address": "192.168.1.100"
}
```

### 4. Configure Consumer App

The consumer app is already configured with the ESP32 service. Just update the IP address:

#### Option A: Environment Variable (Recommended)

Edit `consumer-app/.env.local`:

```env
VITE_ESP32_URL=http://192.168.1.100
```

Then restart the app:

```bash
cd consumer-app
npm run dev
```

#### Option B: In-App Configuration

1. Start the consumer app
2. Login with your credentials
3. Click the ⚙️ settings icon in the Live Data Panel
4. Enter the ESP32 IP address
5. Click "Update"

### 5. Verify Live Data

Once configured, you should see:

1. **Live Data Panel** at the top of the dashboard
2. **Green "Connected" status** indicator
3. **Real-time readings** updating every 2 seconds:
   - Power (W)
   - Voltage (V)
   - Current (A)
   - Energy (kWh)
   - Power Factor
   - Frequency (Hz)

## API Endpoints

### GET /api/live

Returns current live readings from PZEM-004T sensor.

**Response:**
```json
{
  "voltage": 230.5,
  "current": 2.34,
  "power": 539,
  "energy": 12.456,
  "pf": 0.98,
  "frequency": 50.0,
  "battery": 100,
  "timestamp": 123456,
  "device_id": "AABBCCDDEEFF"
}
```

### GET /api/status

Returns ESP32 device status.

**Response:**
```json
{
  "device_id": "AABBCCDDEEFF",
  "wifi_connected": true,
  "lorawan_joined": true,
  "uptime": 3600,
  "ip_address": "192.168.1.100"
}
```

## Consumer App Features

### Live Data Panel

The new `LiveDataPanel` component provides:

- **Real-time updates** every 2 seconds
- **Connection status** indicator
- **Visual readings** with color-coded cards
- **Settings panel** for IP configuration
- **Automatic reconnection** on network issues

### Data Flow

1. **Live Data (ESP32 → App)**
   - Updated every 2 seconds
   - Direct HTTP connection
   - No database involved
   - Minimal latency

2. **Historical Data (Database → App)**
   - Fetched from PostgreSQL/Supabase
   - Used for charts and analysis
   - Aggregated daily/weekly/monthly
   - Stored via LoRaWAN uplink

## Troubleshooting

### Cannot Connect to ESP32

1. **Check WiFi Connection**
   - Verify ESP32 is connected to WiFi
   - Check OLED display for IP address
   - Ping the IP: `ping 192.168.1.100`

2. **Check Firewall**
   - Ensure port 80 is not blocked
   - Try from same network as ESP32

3. **Verify HTTP Server**
   - Test with curl: `curl http://192.168.1.100/api/status`
   - Check Serial Monitor for errors

### Connection Drops

1. **WiFi Signal**
   - Move ESP32 closer to router
   - Check for interference

2. **Power Supply**
   - Ensure stable power supply
   - Check battery level (if applicable)

### Wrong IP Address

1. **Find Current IP**
   - Check OLED display
   - Check Serial Monitor
   - Check router DHCP leases

2. **Static IP (Optional)**
   - Configure static IP in firmware
   - Update router DHCP reservation

## Network Requirements

- ESP32 and consumer app must be on the same network (or have routing between networks)
- Port 80 must be accessible
- CORS is enabled for all origins (development only)

## Security Notes

For production deployment:

1. **Use HTTPS** instead of HTTP
2. **Implement authentication** on ESP32 endpoints
3. **Restrict CORS** to specific origins
4. **Use static IP** or mDNS for device discovery
5. **Add rate limiting** to prevent abuse

## Next Steps

1. Flash the new firmware to ESP32
2. Configure WiFi credentials
3. Note the IP address from OLED
4. Update consumer app configuration
5. Verify live data connection
6. Monitor both live and historical data

## Files Modified/Created

- `firmware/esp32_energy_monitor_with_http.ino` - New firmware with HTTP server
- `consumer-app/src/services/esp32Service.ts` - ESP32 connection service
- `consumer-app/src/components/LiveDataPanel.tsx` - Live data UI component
- `consumer-app/src/styles/components.css` - Live panel styles
- `consumer-app/src/pages/DashboardPage.tsx` - Added live panel to dashboard
- `consumer-app/.env.local` - Added ESP32 URL configuration
