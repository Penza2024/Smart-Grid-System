# Quick Start Guide

Get your ESP32 Energy Monitor up and running in 15 minutes!

## What You'll Need

- ✅ Heltec WiFi LoRa 32 V4 board
- ✅ PZEM-004T energy sensor
- ✅ USB cable for programming
- ✅ WiFi network (2.4GHz)
- ✅ Smartphone (iOS or Android)

## Step 1: Flash the ESP32 (5 minutes)

### Connect Hardware
```
ESP32 GPIO45 → PZEM TX
ESP32 GPIO46 → PZEM RX
ESP32 5V     → PZEM VCC
ESP32 GND    → PZEM GND
```

### Upload Firmware
```bash
# Install PlatformIO
pip install platformio

# Build and upload
cd /path/to/project
pio run --target upload

# Watch serial output
pio device monitor
```

### Save Your Credentials
The ESP32 will display these on boot - **SAVE THEM!**

```
=== CREDENTIALS ===
API user:     admin
API password: abc123xyz789
WS token:     1234567890abcdef
AP password:  wifi1234
===================
```

## Step 2: Connect to WiFi (2 minutes)

### Option A: Web Portal (Easiest)
1. ESP32 creates WiFi network: `EnergyMonitor-XXXXXX`
2. Connect your phone to this network
3. Password: Use "AP password" from credentials
4. Open browser: `http://192.168.4.1/setup`
5. Enter your home WiFi name and password
6. Enter the "WS token" from credentials
7. Click "Save & Reboot"

### Option B: Already Have WiFi Configured?
Skip this step! The ESP32 will auto-connect.

## Step 3: Find Your ESP32 IP (1 minute)

### Method 1: Serial Console
Look for this line:
```
[WiFi] Connected! IP: 192.168.1.100
```

### Method 2: Router Admin Page
1. Open your router's admin page
2. Look for "DHCP Clients" or "Connected Devices"
3. Find device named "EnergyMonitor-Pro"
4. Note the IP address (e.g., `192.168.1.100`)

### Method 3: Network Scanner App
Use an app like "Fing" to scan your network.

## Step 4: Install Mobile App (5 minutes)

### Install Dependencies
```bash
cd zesco-home-app
npm install
```

### Start the App
```bash
# Start Expo
npm start

# Then press:
# 'i' for iOS simulator
# 'a' for Android emulator
# Or scan QR code with Expo Go app
```

## Step 5: Connect App to ESP32 (2 minutes)

1. Open the app
2. Tap **Settings** tab (bottom right)
3. Enter ESP32 IP: `192.168.1.100` (your IP from Step 3)
4. Enter Token: `1234567890abcdef` (your WS token from Step 1)
5. Tap **Connect**

### Success!
You should see:
- ✅ Status: "Connected"
- ✅ Dashboard shows live power readings
- ✅ Values update every second

## Step 6: Verify Everything Works

### Test Live Data
1. Go to **Dashboard** tab
2. Turn on a light or appliance
3. Watch the power reading increase in real-time

### Test Historical Data
1. Let it run for 1-2 hours
2. Go to **History** tab
3. Select "Day" view
4. You should see data points on the chart

### Test Notifications
1. Go to **Notifications** tab
2. You should see utility notifications
3. Try exceeding your power threshold to trigger an alert

## Optional: Enable Cloud Sync

Want automatic cloud backup? Set up Supabase:

### 1. Create Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Sign up (free tier is fine)
3. Create new project
4. Wait 2 minutes for setup

### 2. Create Database Table
1. Go to SQL Editor in Supabase
2. Paste this SQL:

```sql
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

CREATE INDEX idx_energy_readings_device_timestamp 
ON energy_readings(device_id, timestamp DESC);
```

3. Click "Run"

### 3. Get Your Credentials
1. Go to Project Settings → API
2. Copy "Project URL" (e.g., `https://xxxxx.supabase.co`)
3. Copy "anon public" key

### 4. Configure ESP32
Send this command (replace with your values):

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

### 5. Verify Sync
1. Wait 15 minutes (or trigger manually)
2. Check Supabase Table Editor
3. You should see rows in `energy_readings`

Done! Your data is now backed up to the cloud every 15 minutes.

## Troubleshooting

### "Can't connect to ESP32"
- ✅ Phone and ESP32 on same WiFi?
- ✅ IP address correct?
- ✅ Token matches exactly?
- ✅ Try pinging: `ping 192.168.1.100`

### "No data showing"
- ✅ PZEM sensor connected correctly?
- ✅ PZEM has power (LED on)?
- ✅ Check serial console for errors
- ✅ Try resetting ESP32

### "Historical charts empty"
- ✅ Wait at least 1 hour for first data point
- ✅ Check ESP32 serial console for storage errors
- ✅ Verify LittleFS mounted successfully

### "Cloud sync not working"
- ✅ Supabase URL and key correct?
- ✅ ESP32 has internet access?
- ✅ Check serial console for sync errors
- ✅ Verify table exists in Supabase

## What's Next?

### Customize Your Setup
- Change energy price in Settings
- Adjust power threshold
- Configure notification preferences
- Set up peak hour pricing

### Monitor Your Usage
- Check daily/weekly/monthly trends
- Identify high-consumption appliances
- Track cost over time
- Get energy-saving tips

### Advanced Features
- Set up multiple ESP32 devices
- Create custom dashboards in Supabase
- Integrate with Home Assistant
- Add email/SMS alerts

## Need Help?

- 📖 Full documentation: See `SETUP_GUIDE.md`
- 🏗️ Architecture details: See `ARCHITECTURE.md`
- 🐛 Found a bug? Check serial console logs
- 💡 Feature request? Open an issue

## Quick Reference

### ESP32 Endpoints
```
WebSocket:  ws://192.168.1.100/ws
Dashboard:  http://192.168.1.100/
API:        http://192.168.1.100/api/energy
History:    http://192.168.1.100/api/history/hourly
Config:     http://192.168.1.100/api/config
```

### Default Credentials
```
Username: admin
Password: (shown on first boot)
Token:    (shown on first boot)
```

### Mobile App Tabs
```
📊 Dashboard    - Live monitoring
📈 History      - Charts and trends
🔔 Notifications - Alerts and tips
⚙️  Settings     - Configuration
```

---

**Congratulations!** 🎉 Your ESP32 Energy Monitor is now running!

Start monitoring your energy usage and saving money today.
