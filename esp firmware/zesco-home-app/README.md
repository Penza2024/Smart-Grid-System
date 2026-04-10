# ZESCO Home - Energy Monitor Mobile App

A React Native mobile application for monitoring real-time energy consumption from ESP32 Energy Monitor devices.

## Features

- **Live Dashboard**: Real-time power, voltage, current, and energy monitoring
- **WebSocket Connection**: Direct connection to ESP32 device on local network
- **Historical Charts**: View energy usage trends (daily, weekly, monthly)
- **Notifications**: Alerts for high power usage, load shedding, and utility announcements
- **Energy Tips**: Rotating energy-saving tips
- **Settings**: Configure ESP32 connection, pricing, and thresholds

## Architecture

```
Mobile App (React Native)
    ↓ WebSocket (Live Data) + REST API (Historical Data)
ESP32 Device (Local WiFi)
    ↓ HTTP (Background Sync - Transparent)
Supabase (Cloud Database)
```

The app connects directly to the ESP32 device on your local network:
- **Live Data**: WebSocket connection for real-time updates (< 1s latency)
- **Historical Data**: REST API endpoints for hourly/daily records
- **Cloud Sync**: ESP32 automatically syncs to Supabase in the background (user doesn't need to know)

From the user's perspective, they only connect to the ESP32. The cloud sync happens transparently.

## Installation

### Prerequisites

- Node.js 18+ and npm
- Expo CLI: `npm install -g expo-cli`
- iOS Simulator (Mac) or Android Emulator

### Setup

1. Install dependencies:
```bash
cd zesco-home-app
npm install
```

2. Fix Metro Bundler (if you get "too many open files" error):
```bash
# Run the fix script
./fix-metro.sh

# Or manually install Watchman
brew install watchman
```

3. Start the development server:
```bash
npm start
```

4. Run on device/simulator:
```bash
# iOS
npm run ios

# Android
npm run android

# Web (for testing)
npm run web
```

**Troubleshooting:** If you encounter issues, see `TROUBLESHOOTING.md`

## ESP32 Connection

### Finding Your ESP32

1. Connect your phone to the same WiFi network as your ESP32
2. Check your router's connected devices list for the ESP32 IP address
3. The authentication token is displayed on the ESP32 serial console at boot

### Connecting

1. Open the app and go to **Settings**
2. Enter the ESP32 IP address (e.g., `192.168.1.100`)
3. Enter the authentication token from the ESP32
4. Tap **Connect**

### Connection Modes

**Local Connection (Primary)**:
- Direct WebSocket + REST API to ESP32
- Real-time updates via WebSocket (< 1s latency)
- Historical data via REST API (`/api/history/hourly`, `/api/history/daily`)
- Works only on same WiFi network
- ESP32 handles cloud sync transparently in background

## Project Structure

```
zesco-home-app/
├── App.js                      # Main app entry point
├── src/
│   ├── screens/
│   │   ├── DashboardScreen.js  # Live monitoring
│   │   ├── HistoryScreen.js    # Historical charts
│   │   ├── NotificationsScreen.js # Alerts & tips
│   │   └── SettingsScreen.js   # Configuration
│   ├── services/
│   │   ├── esp32Client.js      # WebSocket client
│   │   └── utilityApi.js       # Mock utility API
│   └── store/
│       └── useEnergyStore.js   # Global state (Zustand)
├── package.json
└── app.json
```

## State Management

The app uses **Zustand** for global state management:

- **Connection State**: ESP32 connection status
- **Sensor Data**: Real-time readings from ESP32
- **Notifications**: Device alerts and utility notifications
- **Settings**: User preferences and configuration

## WebSocket Protocol

### Authentication
```javascript
// Client sends
"auth:<token>"

// Server responds
{"auth": "ok"}  // Success
{"auth": "fail"} // Failure
```

### Commands
```javascript
// Request data
"get"

// Update price
"price:0.15"

// Update max power
"maxpow:2200"

// Update device name
"name:MyMonitor"

// Update WiFi
"wifi:SSID|password"
```

### Data Format
```javascript
{
  "v": 120.5,        // Voltage (V)
  "i": 8.234,        // Current (A)
  "p": 992.3,        // Power (W)
  "e": 145.678,      // Energy (kWh)
  "pf": 0.98,        // Power Factor
  "f": 60.0,         // Frequency (Hz)
  "vbat": 3.85,      // Battery Voltage (V)
  "valid": true,     // Data Valid
  "price": 0.15,     // Price per kWh
  "cost_h": 0.1488,  // Cost per hour
  "cost_total": 21.85, // Total cost
  "fw": "4.1.0",     // Firmware version
  "max_power": 2200, // Max power threshold
  "name": "Monitor"  // Device name
}
```

## Utility API (Mock)

The app includes a mock utility API service for demonstration:

- **Load Shedding Schedule**: Stage, time, area
- **Energy Pricing**: Current, peak, off-peak rates
- **Notifications**: Maintenance, price changes

Replace with actual utility provider API in production.

## Supabase Integration

### Schema (To be added)

```sql
-- Energy readings table
CREATE TABLE energy_readings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id),
  device_id TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  voltage FLOAT,
  current FLOAT,
  power FLOAT,
  energy FLOAT,
  cost FLOAT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for efficient queries
CREATE INDEX idx_energy_readings_timestamp 
ON energy_readings(user_id, timestamp DESC);
```

## Development

### Adding New Features

1. **New Screen**: Create in `src/screens/`
2. **New Service**: Create in `src/services/`
3. **State Management**: Update `src/store/useEnergyStore.js`

### Testing

```bash
# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Test WebSocket connection
# 1. Start ESP32 device
# 2. Note IP and token
# 3. Open app Settings
# 4. Enter credentials and connect
```

## Troubleshooting

### Connection Issues

**Problem**: Can't connect to ESP32
- Ensure phone and ESP32 are on same WiFi network
- Check ESP32 IP address is correct
- Verify authentication token matches ESP32
- Check ESP32 is powered on and running

**Problem**: Connection drops frequently
- Check WiFi signal strength
- Ensure ESP32 has stable power supply
- Verify no firewall blocking WebSocket connections

### Data Issues

**Problem**: No data displayed
- Check ESP32 sensor connections (PZEM-004T)
- Verify sensor data is valid on ESP32 serial console
- Ensure WebSocket authentication succeeded

## Production Deployment

### iOS

1. Configure app signing in Xcode
2. Build for release: `expo build:ios`
3. Submit to App Store

### Android

1. Generate signing key
2. Build APK: `expo build:android`
3. Submit to Google Play Store

## License

MIT

## Support

For issues and questions:
- ESP32 Firmware: See main project README
- Mobile App: Create issue in repository
- Utility API: Contact your energy provider
